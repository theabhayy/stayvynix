import User from '../models/User.js';
import Property from '../models/Property.js';
import Booking from '../models/Booking.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';

// ─── USER PROFILE ─────────────────────────────────────────────────────────────
export const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id)
    .populate('wishlist', 'title images location pricing ratings category');
  res.json({ success: true, data: user });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const allowedUpdates = ['name', 'phone', 'bio', 'languages', 'location', 'preferences', 'notificationSettings'];
  const updates = Object.fromEntries(Object.entries(req.body).filter(([k]) => allowedUpdates.includes(k)));

  if (req.file) updates.avatar = req.file.path;

  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
  res.json({ success: true, data: user });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) throw new AppError('Current password is incorrect.', 401);

  user.password = newPassword;
  user.refreshTokens = []; // Invalidate all sessions
  await user.save();

  res.json({ success: true, message: 'Password updated. Please log in again.' });
});

// ─── WISHLIST ─────────────────────────────────────────────────────────────────
export const toggleWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const propertyId = req.params.propertyId;

  const idx = user.wishlist.indexOf(propertyId);
  let action;

  if (idx > -1) {
    user.wishlist.splice(idx, 1);
    action = 'removed';
  } else {
    user.wishlist.push(propertyId);
    action = 'added';
  }

  await user.save({ validateBeforeSave: false });
  res.json({ success: true, message: `Property ${action} from wishlist.`, data: { action, wishlist: user.wishlist } });
});

export const getWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: 'wishlist',
    select: 'title images location pricing ratings category capacity host',
    populate: { path: 'host', select: 'name avatar' },
  });
  res.json({ success: true, data: user.wishlist });
});

// ─── HOST DASHBOARD ───────────────────────────────────────────────────────────
export const getHostProperties = asyncHandler(async (req, res) => {
  const properties = await Property.find({ host: req.user._id })
    .select('title images status ratings bookingsCount totalRevenue pricing.perNight views')
    .sort('-createdAt');
  res.json({ success: true, data: properties });
});

export const getHostBookings = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  const filter = { host: req.user._id };
  if (status) filter.status = status;

  const bookings = await Booking.find(filter)
    .populate('property', 'title images.url location')
    .populate('guest', 'name avatar email phone')
    .sort('-createdAt')
    .skip((page - 1) * limit)
    .limit(parseInt(limit));

  const total = await Booking.countDocuments(filter);
  res.json({ success: true, data: { bookings, total } });
});

export const getHostAnalytics = asyncHandler(async (req, res) => {
  const hostId = req.user._id;
  const { period = '30' } = req.query;
  const daysBack = parseInt(period);
  const since = new Date(Date.now() - daysBack * 24 * 60 * 60 * 1000);

  const [bookingStats, revenueByMonth, topProperties, recentReviews] = await Promise.all([
    Booking.aggregate([
      { $match: { host: hostId, createdAt: { $gte: since } } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          revenue: { $sum: '$pricing.totalPrice' },
        },
      },
    ]),
    Booking.aggregate([
      { $match: { host: hostId, status: { $in: ['confirmed', 'completed'] }, createdAt: { $gte: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000) } } },
      {
        $group: {
          _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } },
          revenue: { $sum: '$pricing.totalPrice' },
          bookings: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]),
    Property.find({ host: hostId, isActive: true })
      .select('title ratings bookingsCount totalRevenue images.url')
      .sort('-totalRevenue')
      .limit(5),
    (await import('../models/Review.js')).default.find()
      .populate({ path: 'property', match: { host: hostId }, select: 'title' })
      .populate('reviewer', 'name avatar')
      .sort('-createdAt')
      .limit(5),
  ]);

  const totalRevenue = bookingStats.reduce((sum, s) => sum + (s.revenue || 0), 0);
  const totalBookings = bookingStats.reduce((sum, s) => sum + s.count, 0);
  const confirmedBookings = bookingStats.find((s) => s._id === 'confirmed')?.count || 0;

  res.json({
    success: true,
    data: {
      summary: { totalRevenue, totalBookings, confirmedBookings, period: daysBack },
      revenueByMonth,
      topProperties,
      recentReviews: recentReviews.filter((r) => r.property),
      bookingStats,
    },
  });
});

export const approveBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) throw new AppError('Booking not found.', 404);
  if (booking.host.toString() !== req.user._id.toString()) throw new AppError('Not authorized.', 403);
  if (booking.status !== 'pending') throw new AppError('Booking is not pending.', 400);

  booking.status = 'confirmed';
  await booking.save();

  const Notification = (await import('../models/Notification.js')).default;
  await Notification.create({
    user: booking.guest,
    type: 'booking_confirmed',
    title: 'Booking Approved! 🎉',
    message: 'Your booking has been approved by the host.',
    metadata: { bookingId: booking._id },
  });

  res.json({ success: true, message: 'Booking approved.', data: booking });
});

// ─── ADMIN PANEL ──────────────────────────────────────────────────────────────
export const adminGetUsers = asyncHandler(async (req, res) => {
  const { role, page = 1, limit = 20, search } = req.query;
  const filter = {};
  if (role) filter.role = role;
  if (search) filter.$or = [
    { name: new RegExp(search, 'i') },
    { email: new RegExp(search, 'i') },
  ];

  const users = await User.find(filter).sort('-createdAt').skip((page - 1) * limit).limit(parseInt(limit));
  const total = await User.countDocuments(filter);
  res.json({ success: true, data: { users, total } });
});

export const adminBanUser = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, { isActive: !req.body.ban }, { new: true });
  res.json({ success: true, message: `User ${req.body.ban ? 'banned' : 'unbanned'}.`, data: user });
});

export const adminGetStats = asyncHandler(async (req, res) => {
  const [totalUsers, totalProperties, totalBookings, revenueData] = await Promise.all([
    User.countDocuments(),
    Property.countDocuments({ isActive: true }),
    Booking.countDocuments(),
    Booking.aggregate([
      { $match: { status: { $in: ['confirmed', 'completed'] } } },
      { $group: { _id: null, total: { $sum: '$pricing.totalPrice' } } },
    ]),
  ]);

  res.json({
    success: true,
    data: {
      totalUsers,
      totalProperties,
      totalBookings,
      totalRevenue: revenueData[0]?.total || 0,
    },
  });
});

export const getNotifications = asyncHandler(async (req, res) => {
  const Notification = (await import('../models/Notification.js')).default;
  const notifications = await Notification.find({ user: req.user._id })
    .sort('-createdAt').limit(30);
  const unreadCount = await Notification.countDocuments({ user: req.user._id, isRead: false });
  res.json({ success: true, data: { notifications, unreadCount } });
});

export const markNotificationRead = asyncHandler(async (req, res) => {
  const Notification = (await import('../models/Notification.js')).default;
  if (req.params.id === 'all') {
    await Notification.updateMany({ user: req.user._id }, { isRead: true });
  } else {
    await Notification.findByIdAndUpdate(req.params.id, { isRead: true });
  }
  res.json({ success: true, message: 'Notifications marked as read.' });
});
