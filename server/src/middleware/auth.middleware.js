import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// ─── Protect: Require valid JWT ───────────────────────────────────────────────
export const protect = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies?.token) {
      token = req.cookies.token;
    }

    if (!token) {
      return res.status(401).json({ success: false, message: 'Access denied. Please log in.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password -refreshTokens');

    if (!user) {
      return res.status(401).json({ success: false, message: 'User no longer exists.' });
    }

    if (!user.isActive) {
      return res.status(401).json({ success: false, message: 'Account has been deactivated.' });
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'JsonWebTokenError') {
      return res.status(401).json({ success: false, message: 'Invalid token.' });
    }
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Token expired. Please log in again.' });
    }
    next(err);
  }
};

// ─── Authorize: Role-based access ────────────────────────────────────────────
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Role '${req.user.role}' is not authorized to access this resource.`,
      });
    }
    next();
  };
};

// ─── Optional auth: Attach user if token exists, but don't require it ────────
export const optionalAuth = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies?.token) {
      token = req.cookies.token;
    }

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password -refreshTokens');
      if (user && user.isActive) req.user = user;
    }
  } catch (_) {
    // Ignore auth errors for optional auth
  }
  next();
};

// ─── Ownership guard: Check if user owns the resource ────────────────────────
export const requireOwnership = (Model, paramKey = 'id') => {
  return async (req, res, next) => {
    try {
      const doc = await Model.findById(req.params[paramKey]);
      if (!doc) {
        return res.status(404).json({ success: false, message: 'Resource not found.' });
      }

      const ownerId = doc.host?.toString() || doc.user?.toString() || doc.creator?.toString() || doc.reviewer?.toString();

      if (ownerId !== req.user._id.toString() && req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Not authorized to modify this resource.' });
      }

      req.resource = doc;
      next();
    } catch (err) {
      next(err);
    }
  };
};
