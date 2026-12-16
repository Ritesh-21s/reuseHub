const Request = require('../models/Request');
const Listing = require('../models/Listing');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

const hasOverlappingRental = async (listingId, startDate, returnDate, excludeRequestId = null) => {
  const query = {
    listing: listingId,
    requestType: 'rent',
    status: 'accepted',
    'rentPeriod.startDate': { $lte: new Date(returnDate) },
    'rentPeriod.returnDate': { $gte: new Date(startDate) },
  };
  if (excludeRequestId) {
    query._id = { $ne: excludeRequestId };
  }
  const conflict = await Request.findOne(query);
  return Boolean(conflict);
};

const createRequest = asyncHandler(async (req, res) => {
  const { listingId, requestType, rentPeriod, exchangeOffer, lendPeriod, message } = req.body;

  const listing = await Listing.findById(listingId);
  if (!listing) {
    throw new ApiError(404, 'Listing not found.');
  }

  if (listing.owner.toString() === req.user._id.toString()) {
    throw new ApiError(400, 'You cannot send a request for your own listing.');
  }

  if (listing.status !== 'active') {
    throw new ApiError(400, 'This listing is currently unavailable for requests.');
  }

  if (requestType === 'rent') {
    if (!rentPeriod?.startDate || !rentPeriod?.returnDate) {
      throw new ApiError(400, 'Start date and return date are required for rental requests.');
    }
    if (new Date(rentPeriod.returnDate) < new Date(rentPeriod.startDate)) {
      throw new ApiError(400, 'Return date must be after start date.');
    }
    const overlap = await hasOverlappingRental(
      listing._id,
      rentPeriod.startDate,
      rentPeriod.returnDate
    );
    if (overlap) {
      throw new ApiError(409, 'Selected rental dates overlap with an already accepted booking.');
    }
  }

  if (requestType === 'exchange' && !exchangeOffer?.offeredItem) {
    throw new ApiError(400, 'Please specify the item you are offering for exchange.');
  }

  if (requestType === 'lend' && (!lendPeriod?.borrowDate || !lendPeriod?.expectedReturnDate)) {
    throw new ApiError(400, 'Borrow date and expected return date are required.');
  }

  const newRequest = await Request.create({
    listing: listing._id,
    requester: req.user._id,
    owner: listing.owner,
    requestType,
    rentPeriod,
    exchangeOffer,
    lendPeriod,
    message: message || '',
  });

  const populated = await newRequest.populate([
    { path: 'listing', select: 'title images listingType status' },
    { path: 'requester', select: 'fullName college department profilePicture' },
    { path: 'owner', select: 'fullName college department profilePicture' },
  ]);

  res.status(201).json(new ApiResponse(201, { request: populated }, 'Request sent successfully'));
});

const getSentRequests = asyncHandler(async (req, res) => {
  const requests = await Request.find({ requester: req.user._id })
    .populate('listing', 'title images listingType status')
    .populate('owner', 'fullName college department profilePicture')
    .sort({ createdAt: -1 });

  res.status(200).json(new ApiResponse(200, { requests }, 'Sent requests fetched'));
});

const getReceivedRequests = asyncHandler(async (req, res) => {
  const requests = await Request.find({ owner: req.user._id })
    .populate('listing', 'title images listingType status')
    .populate('requester', 'fullName college department profilePicture')
    .sort({ createdAt: -1 });

  res.status(200).json(new ApiResponse(200, { requests }, 'Received requests fetched'));
});

const acceptRequest = asyncHandler(async (req, res) => {
  const request = await Request.findById(req.params.id);
  if (!request) throw new ApiError(404, 'Request not found.');

  if (request.owner.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Only the listing owner can accept this request.');
  }

  if (request.status !== 'pending') {
    throw new ApiError(400, `Cannot accept a request that is ${request.status}.`);
  }

  if (request.requestType === 'rent') {
    const overlap = await hasOverlappingRental(
      request.listing,
      request.rentPeriod.startDate,
      request.rentPeriod.returnDate,
      request._id
    );
    if (overlap) {
      throw new ApiError(409, 'These rental dates overlap with another accepted booking.');
    }
  }

  request.status = 'accepted';
  await request.save();

  res.status(200).json(new ApiResponse(200, { request }, 'Request accepted'));
});

const rejectRequest = asyncHandler(async (req, res) => {
  const request = await Request.findById(req.params.id);
  if (!request) throw new ApiError(404, 'Request not found.');

  if (request.owner.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Only the listing owner can reject this request.');
  }

  if (request.status !== 'pending') {
    throw new ApiError(400, `Cannot reject a request that is ${request.status}.`);
  }

  request.status = 'rejected';
  await request.save();

  res.status(200).json(new ApiResponse(200, { request }, 'Request rejected'));
});

const cancelRequest = asyncHandler(async (req, res) => {
  const request = await Request.findById(req.params.id);
  if (!request) throw new ApiError(404, 'Request not found.');

  if (request.requester.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Only the requester can cancel this request.');
  }

  if (request.status !== 'pending') {
    throw new ApiError(400, 'Only pending requests can be cancelled.');
  }

  request.status = 'cancelled';
  await request.save();

  res.status(200).json(new ApiResponse(200, { request }, 'Request cancelled'));
});

const completeRequest = asyncHandler(async (req, res) => {
  const request = await Request.findById(req.params.id);
  if (!request) throw new ApiError(404, 'Request not found.');

  const isParticipant =
    request.owner.toString() === req.user._id.toString() ||
    request.requester.toString() === req.user._id.toString();

  if (!isParticipant) {
    throw new ApiError(403, 'Not authorized to complete this request.');
  }

  if (request.status !== 'accepted') {
    throw new ApiError(400, 'Only accepted requests can be marked as completed.');
  }

  request.status = 'completed';
  await request.save();

  await Promise.all([
    User.findByIdAndUpdate(request.owner, { $inc: { completedTransactions: 1 } }),
    User.findByIdAndUpdate(request.requester, { $inc: { completedTransactions: 1 } }),
  ]);

  res.status(200).json(new ApiResponse(200, { request }, 'Transaction marked as completed'));
});

module.exports = {
  createRequest,
  getSentRequests,
  getReceivedRequests,
  acceptRequest,
  rejectRequest,
  cancelRequest,
  completeRequest,
};
