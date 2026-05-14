import rateLimit from 'express-rate-limit';

const createLimiter = (windowMs, max, message) =>
  rateLimit({
    windowMs,
    max,
    message: { success: false, message },
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res, next, options) => {
      res.status(429).json(options.message);
    },
  });

// Strict limiter for auth routes (login, register, forgot password)
export const authLimiter = createLimiter(
  15 * 60 * 1000, // 15 minutes
  10,
  'Too many auth attempts. Please try again in 15 minutes.'
);

// General API limiter
export const apiLimiter = createLimiter(
  15 * 60 * 1000,
  100,
  'Too many requests. Please slow down.'
);

// Search limiter (slightly more lenient)
export const searchLimiter = createLimiter(
  60 * 1000, // 1 minute
  50,
  'Search limit exceeded. Please wait a moment.'
);

// Upload limiter (very strict)
export const uploadLimiter = createLimiter(
  60 * 60 * 1000, // 1 hour
  20,
  'Upload limit exceeded. Try again in an hour.'
);

// AI endpoint limiter
export const aiLimiter = createLimiter(
  60 * 1000,
  20,
  'AI request limit exceeded. Please wait a moment.'
);
