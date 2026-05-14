import TravelCircle from '../models/TravelCircle.js';
import { asyncHandler, AppError } from '../middleware/errorHandler.js';

export const getMyCircles = asyncHandler(async (req, res) => {
  const circles = await TravelCircle.find({ 'members.user': req.user._id })
    .populate('members.user', 'name avatar')
    .populate('creator', 'name avatar')
    .select('-messages -itinerary')
    .sort('-updatedAt');
  res.json({ success: true, data: circles });
});

export const getCircle = asyncHandler(async (req, res) => {
  const circle = await TravelCircle.findById(req.params.id)
    .populate('members.user', 'name avatar email')
    .populate('creator', 'name avatar')
    .populate('votedProperties.property', 'title images location pricing ratings')
    .populate('votedProperties.addedBy', 'name avatar')
    .populate('votedProperties.votes.user', 'name avatar')
    .populate('messages.sender', 'name avatar')
    .populate('expenses.paidBy', 'name avatar')
    .populate('expenses.splitBetween', 'name avatar');

  if (!circle) throw new AppError('Travel Circle not found.', 404);
  const isMember = circle.members.some((m) => m.user._id.toString() === req.user._id.toString());
  if (!isMember && !circle.isPublic) throw new AppError('Not a member of this circle.', 403);

  res.json({ success: true, data: circle });
});

export const createCircle = asyncHandler(async (req, res) => {
  const circle = await TravelCircle.create({
    ...req.body,
    creator: req.user._id,
    members: [{ user: req.user._id, role: 'admin', status: 'active' }],
  });

  const populated = await circle.populate('creator', 'name avatar');
  res.status(201).json({ success: true, data: populated });
});

export const updateCircle = asyncHandler(async (req, res) => {
  const circle = await TravelCircle.findById(req.params.id);
  if (!circle) throw new AppError('Circle not found.', 404);
  if (circle.creator.toString() !== req.user._id.toString()) throw new AppError('Not authorized.', 403);

  const updated = await TravelCircle.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json({ success: true, data: updated });
});

export const inviteMember = asyncHandler(async (req, res) => {
  const circle = await TravelCircle.findById(req.params.id);
  if (!circle) throw new AppError('Circle not found.', 404);

  const User = (await import('../models/User.js')).default;
  const invitee = await User.findOne({ email: req.body.email });
  if (!invitee) throw new AppError('User with that email not found.', 404);

  const alreadyMember = circle.members.some((m) => m.user.toString() === invitee._id.toString());
  if (alreadyMember) throw new AppError('User is already a member.', 400);

  circle.members.push({ user: invitee._id, status: 'invited' });
  await circle.save();

  const Notification = (await import('../models/Notification.js')).default;
  await Notification.create({
    user: invitee._id,
    type: 'circle_invite',
    title: 'Travel Circle Invitation',
    message: `${req.user.name} invited you to join "${circle.name}"`,
    metadata: { circleId: circle._id },
  });

  res.json({ success: true, message: 'Invitation sent.' });
});

export const joinCircleByCode = asyncHandler(async (req, res) => {
  const circle = await TravelCircle.findOne({ inviteCode: req.params.code });
  if (!circle) throw new AppError('Invalid invite code.', 404);

  const alreadyMember = circle.members.some((m) => m.user.toString() === req.user._id.toString());
  if (alreadyMember) return res.json({ success: true, message: 'Already a member.', data: circle });

  circle.members.push({ user: req.user._id, status: 'active' });
  await circle.save();

  res.json({ success: true, message: 'Joined circle!', data: circle });
});

export const addVoteProperty = asyncHandler(async (req, res) => {
  const circle = await TravelCircle.findById(req.params.id);
  if (!circle) throw new AppError('Circle not found.', 404);

  circle.votedProperties.push({
    property: req.body.propertyId,
    addedBy: req.user._id,
  });
  await circle.save();
  res.json({ success: true, message: 'Property added to voting.' });
});

export const castVote = asyncHandler(async (req, res) => {
  const { propertyVoteId, vote } = req.body; // vote: 'yes' | 'no' | 'maybe'
  const circle = await TravelCircle.findById(req.params.id);
  if (!circle) throw new AppError('Circle not found.', 404);

  const votedProp = circle.votedProperties.id(propertyVoteId);
  if (!votedProp) throw new AppError('Property vote not found.', 404);

  const existingVote = votedProp.votes.find((v) => v.user.toString() === req.user._id.toString());
  if (existingVote) {
    existingVote.vote = vote;
  } else {
    votedProp.votes.push({ user: req.user._id, vote });
  }

  // Recalculate score
  votedProp.voteScore = votedProp.votes.reduce((acc, v) => {
    if (v.vote === 'yes') return acc + 1;
    if (v.vote === 'no') return acc - 1;
    return acc;
  }, 0);

  await circle.save();
  res.json({ success: true, data: votedProp });
});

export const addExpense = asyncHandler(async (req, res) => {
  const circle = await TravelCircle.findById(req.params.id);
  if (!circle) throw new AppError('Circle not found.', 404);

  circle.expenses.push({ ...req.body, paidBy: req.user._id });
  await circle.save();
  res.json({ success: true, data: circle.expenses[circle.expenses.length - 1] });
});

export const updateItinerary = asyncHandler(async (req, res) => {
  const circle = await TravelCircle.findById(req.params.id);
  if (!circle) throw new AppError('Circle not found.', 404);

  circle.itinerary = req.body.itinerary;
  await circle.save();
  res.json({ success: true, data: circle.itinerary });
});
