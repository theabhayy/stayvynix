import Booking from '../models/Booking.js';
import Property from '../models/Property.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';
import { createPaymentIntent, constructWebhookEvent, createRefund } from '../config/stripe.js';
import { sendBookingConfirmationEmail } from '../services/email.service.js';

// ─── CREATE BOOKING + Stripe PaymentIntent ────────────────────────────────────
export const createBooking = asyncHandler(async (req, res) => {
  const { propertyId, checkIn, checkOut, guests, specialRequests } = req.body;

  const property = await Property.findById(propertyId).populate('host', 'name email');
  if (!property || !property.isActive) throw new AppError('Property not found.', 404);

  // Check dates
  const checkInDate = new Date(checkIn);
  const checkOutDate = new Date(checkOut);
  if (checkInDate >= checkOutDate) throw new AppError('Check-out must be after check-in.', 400);
  if (checkInDate < new Date()) throw new AppError('Check-in cannot be in the past.', 400);

  const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24));
  if (nights < property.rules.minNights) {
    throw new AppError(`Minimum stay is ${property.rules.minNights} nights.`, 400);
  }

  // Check availability (no overlapping confirmed/pending bookings)
  const overlap = await Booking.findOne({
    property: propertyId,
    status: { $in: ['confirmed', 'pending'] },
    $or: [
      { checkIn: { $lt: checkOutDate }, checkOut: { $gt: checkInDate } },
    ],
  });
  if (overlap) throw new AppError('Property is not available for selected dates.', 409);

  // Check guest capacity
  const totalGuests = (guests.adults || 1) + (guests.children || 0);
  if (totalGuests > property.capacity.maxGuests) {
    throw new AppError(`Maximum capacity is ${property.capacity.maxGuests} guests.`, 400);
  }

  // Calculate pricing
  const perNight = property.pricing.perNight;
  const subtotal = perNight * nights;
  const cleaningFee = property.pricing.cleaningFee || 0;
  const serviceFee = Math.round(subtotal * 0.12); // 12% platform fee
  const taxes = Math.round(subtotal * 0.08); // 8% taxes
  const totalPrice = subtotal + cleaningFee + serviceFee + taxes;

  // Create Stripe PaymentIntent
  const paymentIntent = await createPaymentIntent({
    amount: totalPrice,
    currency: 'usd',
    metadata: {
      propertyId: propertyId.toString(),
      guestId: req.user._id.toString(),
      checkIn,
      checkOut,
    },
  });

  // Create booking in DB (pending until payment confirmed)
  const booking = await Booking.create({
    guest: req.user._id,
    property: propertyId,
    host: property.host._id,
    checkIn: checkInDate,
    checkOut: checkOutDate,
    guests,
    pricing: { perNight, nights, subtotal, cleaningFee, serviceFee, taxes, totalPrice },
    status: property.instantBook ? 'confirmed' : 'pending',
    payment: { stripePaymentIntentId: paymentIntent.id },
    specialRequests,
    loyaltyPointsEarned: Math.floor(totalPrice),
  });

  // Notify host
  await Notification.create({
    user: property.host._id,
    type: 'booking_pending',
    title: 'New Booking Request',
    message: `${req.user.name} has requested to book "${property.title}"`,
    metadata: { bookingId: booking._id, propertyId },
  });

  res.status(201).json({
    success: true,
    data: {
      booking,
      clientSecret: paymentIntent.client_secret,
      stripePublishableKey: process.env.STRIPE_PUBLISHABLE_KEY,
    },
  });
});

// ─── STRIPE WEBHOOK ───────────────────────────────────────────────────────────
export const stripeWebhook = asyncHandler(async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = constructWebhookEvent(req.body, sig);
  } catch (err) {
    return res.status(400).json({ success: false, message: `Webhook Error: ${err.message}` });
  }

  if (event.type === 'payment_intent.succeeded') {
    const paymentIntent = event.data.object;
    const booking = await Booking.findOne({
      'payment.stripePaymentIntentId': paymentIntent.id,
    }).populate('guest property');

    if (booking) {
      booking.status = 'confirmed';
      booking.payment.paidAt = new Date();
      booking.payment.stripeChargeId = paymentIntent.latest_charge;
      await booking.save();

      // Award loyalty points
      await User.findByIdAndUpdate(booking.guest._id, {
        $inc: { loyaltyPoints: booking.loyaltyPointsEarned },
      });

      // Update property stats
      await Property.findByIdAndUpdate(booking.property._id, {
        $inc: { bookingsCount: 1, totalRevenue: booking.pricing.totalPrice },
      });

      // Send confirmation email
      try {
        await sendBookingConfirmationEmail(booking, booking.guest, booking.property);
      } catch (_) {}

      // Notify guest
      await Notification.create({
        user: booking.guest._id,
        type: 'booking_confirmed',
        title: 'Booking Confirmed! 🎉',
        message: `Your stay at "${booking.property.title}" is confirmed.`,
        metadata: { bookingId: booking._id, propertyId: booking.property._id },
      });
    }
  }

  if (event.type === 'payment_intent.payment_failed') {
    const paymentIntent = event.data.object;
    await Booking.findOneAndUpdate(
      { 'payment.stripePaymentIntentId': paymentIntent.id },
      { status: 'cancelled' }
    );
  }

  res.json({ received: true });
});

// ─── GET MY BOOKINGS ──────────────────────────────────────────────────────────
export const getMyBookings = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  const filter = { guest: req.user._id };
  if (status) filter.status = status;

  const bookings = await Booking.find(filter)
    .populate('property', 'title images location pricing category')
    .populate('host', 'name avatar')
    .sort('-createdAt')
    .skip((page - 1) * limit)
    .limit(parseInt(limit));

  const total = await Booking.countDocuments(filter);

  res.json({
    success: true,
    data: {
      bookings,
      pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) },
    },
  });
});

// ─── GET SINGLE BOOKING ───────────────────────────────────────────────────────
export const getBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id)
    .populate('property', 'title images location pricing rules host')
    .populate('guest', 'name avatar email phone')
    .populate('host', 'name avatar email phone');

  if (!booking) throw new AppError('Booking not found.', 404);

  // Only the guest, host, or admin can see the booking
  const ids = [booking.guest._id.toString(), booking.host._id.toString()];
  if (!ids.includes(req.user._id.toString()) && req.user.role !== 'admin') {
    throw new AppError('Not authorized.', 403);
  }

  res.json({ success: true, data: booking });
});

// ─── CANCEL BOOKING ───────────────────────────────────────────────────────────
export const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) throw new AppError('Booking not found.', 404);

  const isGuest = booking.guest.toString() === req.user._id.toString();
  const isHost = booking.host.toString() === req.user._id.toString();

  if (!isGuest && !isHost && req.user.role !== 'admin') {
    throw new AppError('Not authorized.', 403);
  }

  if (!['pending', 'confirmed'].includes(booking.status)) {
    throw new AppError('Booking cannot be cancelled in its current state.', 400);
  }

  // Issue refund if payment was made
  if (booking.payment?.stripePaymentIntentId && booking.payment.paidAt) {
    const daysUntilCheckIn = Math.ceil((booking.checkIn - new Date()) / (1000 * 60 * 60 * 24));
    const refundAmount = daysUntilCheckIn >= 3 ? booking.pricing.totalPrice : booking.pricing.totalPrice * 0.5;

    try {
      await createRefund(booking.payment.stripePaymentIntentId, refundAmount);
      booking.payment.refundedAt = new Date();
      booking.payment.refundAmount = refundAmount;
      booking.status = 'refunded';
    } catch {
      booking.status = 'cancelled';
    }
  } else {
    booking.status = 'cancelled';
  }

  booking.cancellation = {
    cancelledAt: new Date(),
    cancelledBy: req.user._id,
    reason: req.body.reason || 'Not specified',
    policy: 'standard',
  };

  await booking.save();

  // Notify the other party
  const notifyUser = isGuest ? booking.host : booking.guest;
  await Notification.create({
    user: notifyUser,
    type: 'booking_cancelled',
    title: 'Booking Cancelled',
    message: `A booking has been cancelled.`,
    metadata: { bookingId: booking._id },
  });

  res.json({ success: true, message: 'Booking cancelled.', data: booking });
});
