import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [80, 'Name cannot exceed 80 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    password: {
      type: String,
      minlength: [8, 'Password must be at least 8 characters'],
      select: false,
    },
    googleId: { type: String, select: false },
    avatar: {
      type: String,
      default: '',
    },
    role: {
      type: String,
      enum: ['guest', 'host', 'admin'],
      default: 'guest',
    },
    phone: { type: String, default: '' },
    bio: { type: String, maxlength: 500, default: '' },
    languages: [{ type: String }],
    location: { type: String, default: '' },
    isVerified: { type: Boolean, default: false },
    verificationToken: String,
    verificationTokenExpire: Date,
    resetPasswordToken: String,
    resetPasswordExpire: Date,
    refreshTokens: [{ type: String, select: false }],

    // Loyalty System
    loyaltyPoints: { type: Number, default: 0 },
    loyaltyTier: {
      type: String,
      enum: ['explorer', 'voyager', 'elite'],
      default: 'explorer',
    },

    // Social
    wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Property' }],
    travelCircles: [{ type: mongoose.Schema.Types.ObjectId, ref: 'TravelCircle' }],

    // Preferences (for AI matchmaking)
    preferences: {
      stayTypes: [String],
      amenities: [String],
      budgetRange: { min: Number, max: Number },
      travelStyle: String,
    },

    // Notifications settings
    notificationSettings: {
      email: { type: Boolean, default: true },
      push: { type: Boolean, default: true },
      sms: { type: Boolean, default: false },
    },

    lastActive: { type: Date, default: Date.now },
    isActive: { type: Boolean, default: true },

    // Host-specific
    hostSince: Date,
    hostRating: { type: Number, default: 0 },
    totalEarnings: { type: Number, default: 0 },
    stripeAccountId: String,
  },
  { timestamps: true }
);

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Update loyalty tier based on points
userSchema.pre('save', function (next) {
  if (this.loyaltyPoints >= 2000) this.loyaltyTier = 'elite';
  else if (this.loyaltyPoints >= 500) this.loyaltyTier = 'voyager';
  else this.loyaltyTier = 'explorer';
  next();
});

// Compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Generate JWT
userSchema.methods.generateJWT = function () {
  const jwt = await import('jsonwebtoken');
  return jwt.default.sign({ id: this._id, role: this.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE,
  });
};

// Generate refresh token
userSchema.methods.generateRefreshToken = function () {
  const token = crypto.randomBytes(40).toString('hex');
  this.refreshTokens.push(token);
  return token;
};

// Generate email verification token
userSchema.methods.generateVerificationToken = function () {
  const token = crypto.randomBytes(20).toString('hex');
  this.verificationToken = crypto.createHash('sha256').update(token).digest('hex');
  this.verificationTokenExpire = Date.now() + 24 * 60 * 60 * 1000; // 24h
  return token;
};

// Generate password reset token
userSchema.methods.generateResetToken = function () {
  const token = crypto.randomBytes(20).toString('hex');
  this.resetPasswordToken = crypto.createHash('sha256').update(token).digest('hex');
  this.resetPasswordExpire = Date.now() + 10 * 60 * 1000; // 10 min
  return token;
};

// Virtual: full profile URL
userSchema.virtual('profileUrl').get(function () {
  return `/users/${this._id}`;
});

const User = mongoose.model('User', userSchema);
export default User;
