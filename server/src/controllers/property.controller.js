import Property from '../models/Property.js';
import Booking from '../models/Booking.js';
import Review from '../models/Review.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';

// ─── GET ALL PROPERTIES (with advanced filtering) ─────────────────────────────
export const getProperties = asyncHandler(async (req, res) => {
  const {
    city, country, category, propertyType, minPrice, maxPrice,
    maxGuests, bedrooms, amenities, checkIn, checkOut,
    instantBook, page = 1, limit = 12, sort = '-isFeatured -ratings.average',
    search, lat, lng, radius = 50,
  } = req.query;

  const filter = { isActive: true, status: 'published' };

  if (city) filter['location.city'] = new RegExp(city, 'i');
  if (country) filter['location.country'] = new RegExp(country, 'i');
  if (category) filter.category = category;
  if (propertyType) filter.propertyType = propertyType;
  if (maxGuests) filter['capacity.maxGuests'] = { $gte: parseInt(maxGuests) };
  if (bedrooms) filter['capacity.bedrooms'] = { $gte: parseInt(bedrooms) };
  if (instantBook) filter.instantBook = true;

  if (minPrice || maxPrice) {
    filter['pricing.perNight'] = {};
    if (minPrice) filter['pricing.perNight'].$gte = parseFloat(minPrice);
    if (maxPrice) filter['pricing.perNight'].$lte = parseFloat(maxPrice);
  }

  if (amenities) {
    const amenityList = amenities.split(',').map((a) => a.trim());
    filter.amenities = { $all: amenityList };
  }

  // Full-text search
  if (search) {
    filter.$text = { $search: search };
  }

  // Geolocation filter
  if (lat && lng) {
    filter['location.lat'] = { $gte: parseFloat(lat) - radius / 111, $lte: parseFloat(lat) + radius / 111 };
    filter['location.lng'] = { $gte: parseFloat(lng) - radius / 111, $lte: parseFloat(lng) + radius / 111 };
  }

  // Date availability filter
  if (checkIn && checkOut) {
    filter.blockedDates = {
      $not: {
        $elemMatch: {
          from: { $lt: new Date(checkOut) },
          to: { $gt: new Date(checkIn) },
        },
      },
    };
  }

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const total = await Property.countDocuments(filter);

  const properties = await Property.find(filter)
    .populate('host', 'name avatar hostSince hostRating')
    .select('-blockedDates -aiTags')
    .sort(sort)
    .skip(skip)
    .limit(parseInt(limit));

  res.json({
    success: true,
    data: {
      properties,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / parseInt(limit)),
      },
    },
  });
});

// ─── GET SINGLE PROPERTY ──────────────────────────────────────────────────────
export const getProperty = asyncHandler(async (req, res) => {
  const property = await Property.findById(req.params.id)
    .populate('host', 'name avatar bio hostSince hostRating languages createdAt')
    .populate({
      path: 'reviews',
      populate: { path: 'reviewer', select: 'name avatar' },
      options: { sort: { createdAt: -1 }, limit: 10 },
    });

  if (!property || !property.isActive) {
    throw new AppError('Property not found.', 404);
  }

  // Increment views (non-blocking)
  Property.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } }).exec();

  res.json({ success: true, data: property });
});

// ─── CREATE PROPERTY ──────────────────────────────────────────────────────────
export const createProperty = asyncHandler(async (req, res) => {
  const propertyData = { ...req.body, host: req.user._id };

  // Handle uploaded images
  if (req.files?.length > 0) {
    propertyData.images = req.files.map((file, i) => ({
      url: file.path,
      publicId: file.filename,
      isPrimary: i === 0,
    }));
  }

  const property = await Property.create(propertyData);

  // Make user a host if they aren't already
  if (req.user.role === 'guest') {
    await import('../models/User.js').then(({ default: User }) =>
      User.findByIdAndUpdate(req.user._id, { role: 'host', hostSince: new Date() })
    );
  }

  res.status(201).json({
    success: true,
    message: 'Property created successfully.',
    data: property,
  });
});

// ─── UPDATE PROPERTY ──────────────────────────────────────────────────────────
export const updateProperty = asyncHandler(async (req, res) => {
  const property = await Property.findById(req.params.id);
  if (!property) throw new AppError('Property not found.', 404);

  if (property.host.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new AppError('Not authorized to update this property.', 403);
  }

  // Handle new image uploads
  if (req.files?.length > 0) {
    const newImages = req.files.map((file) => ({
      url: file.path,
      publicId: file.filename,
    }));
    req.body.images = [...(property.images || []), ...newImages];
  }

  const updated = await Property.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.json({ success: true, message: 'Property updated.', data: updated });
});

// ─── DELETE PROPERTY ──────────────────────────────────────────────────────────
export const deleteProperty = asyncHandler(async (req, res) => {
  const property = await Property.findById(req.params.id);
  if (!property) throw new AppError('Property not found.', 404);

  if (property.host.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new AppError('Not authorized to delete this property.', 403);
  }

  // Soft delete
  property.isActive = false;
  property.status = 'suspended';
  await property.save();

  res.json({ success: true, message: 'Property removed.' });
});

// ─── GET AVAILABILITY ─────────────────────────────────────────────────────────
export const getAvailability = asyncHandler(async (req, res) => {
  const property = await Property.findById(req.params.id).select('blockedDates rules');
  if (!property) throw new AppError('Property not found.', 404);

  const bookings = await Booking.find({
    property: req.params.id,
    status: { $in: ['confirmed', 'pending'] },
  }).select('checkIn checkOut');

  const blockedRanges = [
    ...property.blockedDates,
    ...bookings.map((b) => ({ from: b.checkIn, to: b.checkOut, reason: 'booked' })),
  ];

  res.json({ success: true, data: { blockedRanges, rules: property.rules } });
});

// ─── PUBLISH / UNPUBLISH ──────────────────────────────────────────────────────
export const togglePublish = asyncHandler(async (req, res) => {
  const property = await Property.findById(req.params.id);
  if (!property) throw new AppError('Property not found.', 404);

  if (property.host.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    throw new AppError('Not authorized.', 403);
  }

  property.status = property.status === 'published' ? 'draft' : 'published';
  await property.save();

  res.json({
    success: true,
    message: `Property ${property.status === 'published' ? 'published' : 'unpublished'}.`,
    data: { status: property.status },
  });
});

// ─── GET FEATURED PROPERTIES ──────────────────────────────────────────────────
export const getFeatured = asyncHandler(async (req, res) => {
  const properties = await Property.find({ isFeatured: true, isActive: true, status: 'published' })
    .populate('host', 'name avatar')
    .select('title images location pricing ratings category capacity')
    .limit(8)
    .sort('-ratings.average');

  res.json({ success: true, data: properties });
});

// ─── GET CATEGORIES WITH COUNTS ───────────────────────────────────────────────
export const getCategories = asyncHandler(async (req, res) => {
  const categories = await Property.aggregate([
    { $match: { isActive: true, status: 'published' } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);
  res.json({ success: true, data: categories });
});
