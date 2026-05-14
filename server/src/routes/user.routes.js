import express from 'express';
import {
  getProfile, updateProfile, changePassword, toggleWishlist, getWishlist,
  getHostProperties, getHostBookings, getHostAnalytics, approveBooking,
  adminGetUsers, adminBanUser, adminGetStats, getNotifications, markNotificationRead,
} from '../controllers/user.controller.js';
import { protect, authorize } from '../middleware/auth.middleware.js';
import { uploadAvatar } from '../middleware/upload.middleware.js';
import { createReview, getPropertyReviews, deleteReview, addHostResponse } from '../controllers/review.controller.js';

const router = express.Router();

// Profile
router.get('/me', protect, getProfile);
router.put('/me', protect, uploadAvatar, updateProfile);
router.put('/me/password', protect, changePassword);

// Wishlist
router.get('/wishlist', protect, getWishlist);
router.post('/wishlist/:propertyId', protect, toggleWishlist);
router.delete('/wishlist/:propertyId', protect, toggleWishlist);

// Notifications
router.get('/notifications', protect, getNotifications);
router.patch('/notifications/:id/read', protect, markNotificationRead);
router.patch('/notifications/all/read', protect, markNotificationRead);

// Host Dashboard
router.get('/host/properties', protect, authorize('host', 'admin'), getHostProperties);
router.get('/host/bookings', protect, authorize('host', 'admin'), getHostBookings);
router.get('/host/analytics', protect, authorize('host', 'admin'), getHostAnalytics);
router.patch('/host/bookings/:id/approve', protect, authorize('host', 'admin'), approveBooking);

// Reviews
router.post('/reviews', protect, createReview);
router.get('/reviews/property/:id', getPropertyReviews);
router.delete('/reviews/:id', protect, deleteReview);
router.post('/reviews/:id/response', protect, addHostResponse);

// Admin
router.get('/admin/users', protect, authorize('admin'), adminGetUsers);
router.patch('/admin/users/:id/ban', protect, authorize('admin'), adminBanUser);
router.get('/admin/stats', protect, authorize('admin'), adminGetStats);

export default router;
