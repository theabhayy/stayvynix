import mongoose from 'mongoose';

const propertySchema = new mongoose.Schema(
  {
    host: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Property title is required'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    slug: { type: String, unique: true },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: [3000, 'Description cannot exceed 3000 characters'],
    },
    category: {
      type: String,
      required: true,
      enum: [
        'beachfront', 'mountain', 'city', 'countryside', 'desert',
        'treehouse', 'cabin', 'villa', 'apartment', 'penthouse',
        'castle', 'boat', 'container', 'tiny-home', 'farm',
        'tropical', 'lake', 'ski', 'island', 'historic',
      ],
    },
    propertyType: {
      type: String,
      required: true,
      enum: ['entire-place', 'private-room', 'shared-room', 'hotel-room'],
    },
    images: [
      {
        url: { type: String, required: true },
        publicId: String,
        caption: String,
        isPrimary: { type: Boolean, default: false },
      },
    ],
    location: {
      address: { type: String, required: true },
      city: { type: String, required: true },
      state: String,
      country: { type: String, required: true },
      postalCode: String,
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    amenities: [
      {
        type: String,
        enum: [
          'wifi', 'pool', 'gym', 'kitchen', 'parking', 'air-conditioning',
          'heating', 'washer', 'dryer', 'tv', 'fireplace', 'bbq-grill',
          'hot-tub', 'balcony', 'garden', 'beach-access', 'ski-in-out',
          'workspace', 'pets-allowed', 'smoking-allowed', 'elevator',
          'security-camera', 'first-aid-kit', 'fire-extinguisher',
          'smoke-detector', 'carbon-monoxide-detector', 'baby-crib',
          'high-chair', 'ev-charger', 'breakfast-included',
        ],
      },
    ],
    pricing: {
      perNight: { type: Number, required: true, min: 1 },
      weeklyDiscount: { type: Number, default: 0, min: 0, max: 50 }, // percentage
      monthlyDiscount: { type: Number, default: 0, min: 0, max: 50 },
      cleaningFee: { type: Number, default: 0 },
      serviceFee: { type: Number, default: 0 },
      currency: { type: String, default: 'USD' },
    },
    capacity: {
      maxGuests: { type: Number, required: true, min: 1 },
      bedrooms: { type: Number, required: true, min: 0 },
      beds: { type: Number, required: true, min: 1 },
      bathrooms: { type: Number, required: true, min: 0.5 },
    },
    rules: {
      checkInTime: { type: String, default: '15:00' },
      checkOutTime: { type: String, default: '11:00' },
      minNights: { type: Number, default: 1 },
      maxNights: { type: Number, default: 365 },
      allowPets: { type: Boolean, default: false },
      allowSmoking: { type: Boolean, default: false },
      allowParties: { type: Boolean, default: false },
      customRules: [String],
    },
    // Blocked dates (host-blocked or booked)
    blockedDates: [
      {
        from: Date,
        to: Date,
        reason: { type: String, enum: ['booked', 'host-blocked', 'maintenance'], default: 'booked' },
      },
    ],
    // AI-generated tags for matchmaking
    aiTags: [String],
    tags: [String],
    // Ratings summary (denormalized for performance)
    ratings: {
      average: { type: Number, default: 0, min: 0, max: 5 },
      count: { type: Number, default: 0 },
      cleanliness: { type: Number, default: 0 },
      accuracy: { type: Number, default: 0 },
      communication: { type: Number, default: 0 },
      location: { type: Number, default: 0 },
      checkIn: { type: Number, default: 0 },
      value: { type: Number, default: 0 },
    },
    instantBook: { type: Boolean, default: false },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    status: {
      type: String,
      enum: ['draft', 'published', 'suspended'],
      default: 'draft',
    },
    views: { type: Number, default: 0 },
    bookingsCount: { type: Number, default: 0 },
    totalRevenue: { type: Number, default: 0 },
    // Weather info (cached)
    weather: {
      climate: String,
      bestMonths: [String],
      lastUpdated: Date,
    },
    nearbyAttractions: [
      {
        name: String,
        distance: String,
        type: String,
      },
    ],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual: reviews (populated separately)
propertySchema.virtual('reviews', {
  ref: 'Review',
  localField: '_id',
  foreignField: 'property',
});

// Indexes for performance
propertySchema.index({ 'location.lat': 1, 'location.lng': 1 });
propertySchema.index({ 'location.city': 'text', title: 'text', description: 'text', tags: 'text' });
propertySchema.index({ 'pricing.perNight': 1 });
propertySchema.index({ category: 1 });
propertySchema.index({ host: 1 });
propertySchema.index({ isActive: 1, status: 1 });
propertySchema.index({ isFeatured: -1, 'ratings.average': -1 });

// Auto-generate slug
propertySchema.pre('save', async function (next) {
  if (!this.isModified('title')) return next();
  const slugify = (await import('slugify')).default;
  this.slug = `${slugify(this.title, { lower: true, strict: true })}-${this._id.toString().slice(-6)}`;
  next();
});

const Property = mongoose.model('Property', propertySchema);
export default Property;
