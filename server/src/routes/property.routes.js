import express from 'express';
import {
  getProperties, getProperty, createProperty, updateProperty,
  deleteProperty, getAvailability, togglePublish, getFeatured, getCategories,
} from '../controllers/property.controller.js';
import { protect, authorize, optionalAuth } from '../middleware/auth.middleware.js';
import { uploadPropertyImages } from '../middleware/upload.middleware.js';
import { searchLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.get('/', searchLimiter, optionalAuth, getProperties);
router.get('/featured', getFeatured);
router.get('/categories', getCategories);
router.get('/:id', optionalAuth, getProperty);
router.get('/:id/availability', getAvailability);

router.post('/', protect, uploadPropertyImages, createProperty);
router.put('/:id', protect, uploadPropertyImages, updateProperty);
router.delete('/:id', protect, deleteProperty);
router.patch('/:id/publish', protect, togglePublish);

export default router;
