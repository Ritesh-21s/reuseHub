const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const Listing = require('../models/Listing');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

const findOrCreateConversation = asyncHandler(async (req, res) => {
  const { listingId } = req.body;
  if (!listingId) {
    throw new ApiError(400, 'listingId is required.');
  }

  const listing = await Listing.findById(listingId);
  if (!listing) {
    throw new ApiError(404, 'Listing not found.');
  }

  if (listing.owner.toString() === req.user._id.toString()) {
    throw new ApiError(400, 'You cannot start a conversation on your own listing.');
  }

  let conversation = await Conversation.findOne({
    listing: listing._id,
    participants: { $all: [req.user._id, listing.owner] },
  })
    .populate('listing', 'title images listingType sellDetails rentDetails lendDetails status')
    .populate('participants', 'fullName profilePicture college')
    .populate('lastMessage');

  if (!conversation) {
    conversation = await Conversation.create({
      listing: listing._id,
      participants: [req.user._id, listing.owner],
      unreadCounts: {
        [req.user._id.toString()]: 0,
        [listing.owner.toString()]: 0,
      },
    });

    conversation = await conversation.populate([
      { path: 'listing', select: 'title images listingType sellDetails rentDetails lendDetails status' },
      { path: 'participants', select: 'fullName profilePicture college' },
    ]);
  }

  res.status(200).json(new ApiResponse(200, { conversation }, 'Conversation ready'));
});

const getConversations = asyncHandler(async (req, res) => {
  const conversations = await Conversation.find({
    participants: req.user._id,
  })
    .populate('listing', 'title images listingType sellDetails rentDetails lendDetails status')
    .populate('participants', 'fullName profilePicture college')
    .populate('lastMessage')
    .sort({ updatedAt: -1 });

  res.status(200).json(new ApiResponse(200, { conversations }, 'Conversations fetched'));
});

const getMessages = asyncHandler(async (req, res) => {
  const conversation = await Conversation.findById(req.params.id);
  if (!conversation) {
    throw new ApiError(404, 'Conversation not found.');
  }

  const isMember = conversation.participants.some(
    (p) => p.toString() === req.user._id.toString()
  );
  if (!isMember) {
    throw new ApiError(403, 'You are not a participant in this conversation.');
  }

  conversation.unreadCounts.set(req.user._id.toString(), 0);
  await conversation.save();

  const messages = await Message.find({ conversation: conversation._id })
    .populate('sender', 'fullName profilePicture')
    .sort({ createdAt: 1 });

  res.status(200).json(new ApiResponse(200, { messages }, 'Messages fetched'));
});

const sendMessage = asyncHandler(async (req, res) => {
  const { text } = req.body;
  if (!text || !text.trim()) {
    throw new ApiError(400, 'Message text cannot be empty.');
  }

  const conversation = await Conversation.findById(req.params.id);
  if (!conversation) {
    throw new ApiError(404, 'Conversation not found.');
  }

  const isMember = conversation.participants.some(
    (p) => p.toString() === req.user._id.toString()
  );
  if (!isMember) {
    throw new ApiError(403, 'You are not a participant in this conversation.');
  }

  const message = await Message.create({
    conversation: conversation._id,
    sender: req.user._id,
    text: text.trim(),
    readBy: [req.user._id],
  });

  const populatedMessage = await message.populate('sender', 'fullName profilePicture');

  const otherParticipant = conversation.participants.find(
    (p) => p.toString() !== req.user._id.toString()
  );
  if (otherParticipant) {
    const prevUnread = conversation.unreadCounts.get(otherParticipant.toString()) || 0;
    conversation.unreadCounts.set(otherParticipant.toString(), prevUnread + 1);
  }
  conversation.lastMessage = message._id;
  await conversation.save();

  const io = req.app.get('io');
  if (io) {
    io.to(`conv:${conversation._id}`).emit('receive_message', populatedMessage);
    if (otherParticipant) {
      io.to(`user:${otherParticipant.toString()}`).emit('new_message_notification', {
        conversationId: conversation._id,
        message: populatedMessage,
      });
    }
  }

  res.status(201).json(new ApiResponse(201, { message: populatedMessage }, 'Message sent'));
});

module.exports = {
  findOrCreateConversation,
  getConversations,
  getMessages,
  sendMessage,
};
