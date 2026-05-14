import Review from '../models/Review.js';
import Booking from '../models/Booking.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';

export const createReview = asyncHandler(async (req, res) => {
  const { propertyId, bookingId, rating, comment, categories } = req.body;

  const booking = await Booking.findById(bookingId);
  if (!booking) throw new AppError('Booking not found.', 404);
  if (booking.guest.toString() !== req.user._id.toString()) throw new AppError('Not authorized.', 403);
  if (booking.status !== 'completed' && booking.checkOut > new Date()) {
    if (new Date() < booking.checkOut) throw new AppError('You can only review after your stay.', 400);
  }
  if (booking.hasReview) throw new AppError('You already reviewed this stay.', 400);

  const review = await Review.create({
    reviewer: req.user._id,
    property: propertyId,
    booking: bookingId,
    rating,
    comment,
    categories,
  });

  await Booking.findByIdAndUpdate(bookingId, { hasReview: true, status: 'completed' });
  const populated = await review.populate('reviewer', 'name avatar');

  res.status(201).json({ success: true, data: populated });
});

export const getPropertyReviews = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const reviews = await Review.find({ property: req.params.id, isHidden: false })
    .populate('reviewer', 'name avatar createdAt')
    .sort('-createdAt')
    .skip((page - 1) * limit)
    .limit(parseInt(limit));

  const total = await Review.countDocuments({ property: req.params.id, isHidden: false });
  res.json({ success: true, data: { reviews, total } });
});

export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new AppError('Review not found.', 404);
  if (review.reviewer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new AppError('Not authorized.', 403);
  }
  review.isHidden = true;
  await review.save();
  res.json({ success: true, message: 'Review removed.' });
});

export const addHostResponse = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id).populate('property', 'host');
  if (!review) throw new AppError('Review not found.', 404);
  if (review.property.host.toString() !== req.user._id.toString()) throw new AppError('Not authorized.', 403);
  review.hostResponse = { comment: req.body.comment, respondedAt: new Date() };
  await review.save();
  res.json({ success: true, data: review });
});
