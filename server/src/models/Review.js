import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    reviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
      required: true,
    },
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      required: [true, 'Review comment is required'],
      minlength: [20, 'Review must be at least 20 characters'],
      maxlength: [2000, 'Review cannot exceed 2000 characters'],
    },
    categories: {
      cleanliness: { type: Number, min: 1, max: 5 },
      accuracy: { type: Number, min: 1, max: 5 },
      communication: { type: Number, min: 1, max: 5 },
      location: { type: Number, min: 1, max: 5 },
      checkIn: { type: Number, min: 1, max: 5 },
      value: { type: Number, min: 1, max: 5 },
    },
    hostResponse: {
      comment: String,
      respondedAt: Date,
    },
    isVerified: { type: Boolean, default: true }, // Verified = linked to actual booking
    isHidden: { type: Boolean, default: false },
    helpfulVotes: { type: Number, default: 0 },
    photos: [String], // Guest can add photos to review
  },
  { timestamps: true }
);

// One review per booking per reviewer
reviewSchema.index({ reviewer: 1, booking: 1 }, { unique: true });
reviewSchema.index({ property: 1, createdAt: -1 });

// Post save — update property ratings
reviewSchema.post('save', async function () {
  await updatePropertyRatings(this.property);
});

reviewSchema.post('remove', async function () {
  await updatePropertyRatings(this.property);
});

async function updatePropertyRatings(propertyId) {
  const Property = mongoose.model('Property');
  const stats = await mongoose.model('Review').aggregate([
    { $match: { property: propertyId, isHidden: false } },
    {
      $group: {
        _id: '$property',
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 },
        avgCleanliness: { $avg: '$categories.cleanliness' },
        avgAccuracy: { $avg: '$categories.accuracy' },
        avgCommunication: { $avg: '$categories.communication' },
        avgLocation: { $avg: '$categories.location' },
        avgCheckIn: { $avg: '$categories.checkIn' },
        avgValue: { $avg: '$categories.value' },
      },
    },
  ]);

  if (stats.length > 0) {
    const s = stats[0];
    await Property.findByIdAndUpdate(propertyId, {
      'ratings.average': Math.round(s.avgRating * 10) / 10,
      'ratings.count': s.count,
      'ratings.cleanliness': Math.round((s.avgCleanliness || 0) * 10) / 10,
      'ratings.accuracy': Math.round((s.avgAccuracy || 0) * 10) / 10,
      'ratings.communication': Math.round((s.avgCommunication || 0) * 10) / 10,
      'ratings.location': Math.round((s.avgLocation || 0) * 10) / 10,
      'ratings.checkIn': Math.round((s.avgCheckIn || 0) * 10) / 10,
      'ratings.value': Math.round((s.avgValue || 0) * 10) / 10,
    });
  } else {
    await Property.findByIdAndUpdate(propertyId, {
      'ratings.average': 0,
      'ratings.count': 0,
    });
  }
}

const Review = mongoose.model('Review', reviewSchema);
export default Review;
