import mongoose from 'mongoose';

const travelCircleSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Circle name is required'],
      trim: true,
      maxlength: [80, 'Name cannot exceed 80 characters'],
    },
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    members: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        role: { type: String, enum: ['admin', 'member'], default: 'member' },
        joinedAt: { type: Date, default: Date.now },
        status: { type: String, enum: ['invited', 'active', 'left'], default: 'invited' },
      },
    ],
    destination: {
      city: String,
      country: String,
      lat: Number,
      lng: Number,
      description: String,
    },
    dateRange: {
      from: Date,
      to: Date,
    },
    budget: {
      total: Number,
      perPerson: Number,
      currency: { type: String, default: 'USD' },
    },
    status: {
      type: String,
      enum: ['planning', 'booked', 'completed', 'cancelled'],
      default: 'planning',
    },
    coverImage: String,
    inviteCode: { type: String, unique: true },

    // Property voting system
    votedProperties: [
      {
        property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property' },
        addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        votes: [
          {
            user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
            vote: { type: String, enum: ['yes', 'no', 'maybe'] },
          },
        ],
        voteScore: { type: Number, default: 0 },
        addedAt: { type: Date, default: Date.now },
      },
    ],

    // Shared itinerary
    itinerary: [
      {
        day: Number,
        date: Date,
        activities: [
          {
            time: String,
            title: String,
            description: String,
            location: String,
            type: { type: String, enum: ['accommodation', 'food', 'activity', 'transport', 'other'] },
            cost: Number,
            addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
          },
        ],
      },
    ],

    // Expense splitting
    expenses: [
      {
        description: { type: String, required: true },
        amount: { type: Number, required: true },
        currency: { type: String, default: 'USD' },
        paidBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        splitBetween: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
        splitType: { type: String, enum: ['equal', 'custom'], default: 'equal' },
        customSplits: [
          {
            user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
            amount: Number,
          },
        ],
        category: { type: String, enum: ['accommodation', 'food', 'transport', 'activity', 'other'] },
        date: { type: Date, default: Date.now },
        isSettled: { type: Boolean, default: false },
      },
    ],

    // Group chat messages
    messages: [
      {
        sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        content: String,
        type: { type: String, enum: ['text', 'image', 'system'], default: 'text' },
        timestamp: { type: Date, default: Date.now },
        readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
      },
    ],

    tags: [String],
    description: { type: String, maxlength: 500 },
    isPublic: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Auto-generate invite code
travelCircleSchema.pre('save', function (next) {
  if (!this.inviteCode) {
    this.inviteCode = Math.random().toString(36).slice(2, 10).toUpperCase();
  }
  next();
});

// Virtual: expense balances
travelCircleSchema.virtual('balances').get(function () {
  const balances = {};
  for (const expense of this.expenses) {
    if (expense.isSettled) continue;
    const perPerson = expense.amount / expense.splitBetween.length;
    const paidById = expense.paidBy?.toString();
    if (!balances[paidById]) balances[paidById] = 0;
    balances[paidById] += expense.amount;
    for (const userId of expense.splitBetween) {
      const uid = userId.toString();
      if (uid !== paidById) {
        if (!balances[uid]) balances[uid] = 0;
        balances[uid] -= perPerson;
      }
    }
  }
  return balances;
});

travelCircleSchema.index({ creator: 1 });
travelCircleSchema.index({ 'members.user': 1 });
travelCircleSchema.index({ inviteCode: 1 });

const TravelCircle = mongoose.model('TravelCircle', travelCircleSchema);
export default TravelCircle;
