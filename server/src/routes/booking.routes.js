import express from 'express';
import {
  createBooking, getMyBookings, getBooking,
  cancelBooking, stripeWebhook,
} from '../controllers/booking.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

// Stripe webhook (raw body needed)
router.post('/webhook', express.raw({ type: 'application/json' }), stripeWebhook);

router.post('/', protect, createBooking);
router.get('/my', protect, getMyBookings);
router.get('/:id', protect, getBooking);
router.patch('/:id/cancel', protect, cancelBooking);

export default router;
