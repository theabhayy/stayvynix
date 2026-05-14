import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    guest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
      required: true,
    },
    host: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    checkIn: { type: Date, required: true },
    checkOut: { type: Date, required: true },
    guests: {
      adults: { type: Number, required: true, min: 1 },
      children: { type: Number, default: 0 },
      infants: { type: Number, default: 0 },
      pets: { type: Number, default: 0 },
    },
    pricing: {
      perNight: Number,
      nights: Number,
      subtotal: Number,
      cleaningFee: Number,
      serviceFee: Number,
      taxes: Number,
      discountAmount: Number,
      totalPrice: { type: Number, required: true },
      currency: { type: String, default: 'USD' },
    },
    status: {
      type: String,
      enum: [
        'pending',       // Awaiting host confirmation
        'confirmed',     // Host approved / instant book
        'cancelled',     // Cancelled by guest or host
        'completed',     // Stay completed
        'no-show',       // Guest didn't show
        'refunded',      // Refund issued
      ],
      default: 'pending',
    },
    payment: {
      stripePaymentIntentId: String,
      stripeChargeId: String,
      method: String,
      paidAt: Date,
      refundedAt: Date,
      refundAmount: Number,
    },
    specialRequests: { type: String, maxlength: 500 },
    cancellation: {
      cancelledAt: Date,
      cancelledBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      reason: String,
      policy: String,
    },
    checkInInstructions: String,
    loyaltyPointsEarned: { type: Number, default: 0 },
    hasReview: { type: Boolean, default: false },
    confirmationCode: { type: String, unique: true },
  },
  { timestamps: true }
);

// Auto-generate confirmation code
bookingSchema.pre('save', function (next) {
  if (!this.confirmationCode) {
    this.confirmationCode = `SVX-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  }
  next();
});

// Calculate nights
bookingSchema.virtual('nights').get(function () {
  return Math.ceil((this.checkOut - this.checkIn) / (1000 * 60 * 60 * 24));
});

bookingSchema.index({ guest: 1 });
bookingSchema.index({ property: 1 });
bookingSchema.index({ host: 1 });
bookingSchema.index({ status: 1 });
bookingSchema.index({ checkIn: 1, checkOut: 1 });

const Booking = mongoose.model('Booking', bookingSchema);
export default Booking;
