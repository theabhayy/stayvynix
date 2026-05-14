import express from 'express';
import { aiMatchmaking, aiAssistant, voiceSearch } from '../controllers/ai.controller.js';
import { protect, optionalAuth } from '../middleware/auth.middleware.js';
import { aiLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.post('/matchmaking', aiLimiter, optionalAuth, aiMatchmaking);
router.post('/assistant', aiLimiter, optionalAuth, aiAssistant);
router.post('/voice-search', aiLimiter, voiceSearch);

export default router;
