import express from 'express';
import {
  getMyCircles, getCircle, createCircle, updateCircle,
  inviteMember, joinCircleByCode, addVoteProperty, castVote,
  addExpense, updateItinerary,
} from '../controllers/circle.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

router.get('/', protect, getMyCircles);
router.post('/', protect, createCircle);
router.get('/join/:code', protect, joinCircleByCode);
router.get('/:id', protect, getCircle);
router.put('/:id', protect, updateCircle);
router.post('/:id/invite', protect, inviteMember);
router.post('/:id/vote-properties', protect, addVoteProperty);
router.post('/:id/vote', protect, castVote);
router.post('/:id/expenses', protect, addExpense);
router.put('/:id/itinerary', protect, updateItinerary);

export default router;
