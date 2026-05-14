import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      required: true,
      enum: [
        'booking_confirmed',
        'booking_cancelled',
        'booking_pending',
        'booking_completed',
        'payment_received',
        'review_posted',
        'new_message',
        'circle_invite',
        'circle_vote',
        'host_approved',
        'loyalty_upgrade',
        'property_published',
        'system',
      ],
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    isRead: { type: Boolean, default: false },
    metadata: {
      bookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking' },
      propertyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Property' },
      userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      circleId: { type: mongoose.Schema.Types.ObjectId, ref: 'TravelCircle' },
      conversationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Conversation' },
      link: String,
      imageUrl: String,
    },
    expiresAt: Date,
  },
  { timestamps: true }
);

notificationSchema.index({ user: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const Notification = mongoose.model('Notification', notificationSchema);
export default Notification;
