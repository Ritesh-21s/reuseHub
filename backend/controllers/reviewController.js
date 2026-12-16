const Review = require('../models/Review');
const Request = require('../models/Request');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

const createReview = asyncHandler(async (req, res) => {
  const { transactionRequestId, rating, comment } = req.body;

  const request = await Request.findById(transactionRequestId);
  if (!request) {
    throw new ApiError(404, 'Transaction request not found.');
  }

  if (request.status !== 'completed') {
    throw new ApiError(400, 'You can only review a completed transaction.');
  }

  const isOwner = request.owner.toString() === req.user._id.toString();
  const isRequester = request.requester.toString() === req.user._id.toString();

  if (!isOwner && !isRequester) {
    throw new ApiError(403, 'Only participants of this transaction can leave a review.');
  }

  const revieweeId = isOwner ? request.requester : request.owner;

  const existing = await Review.findOne({
    transactionRequest: request._id,
    reviewer: req.user._id,
  });
  if (existing) {
    throw new ApiError(409, 'You have already reviewed this transaction.');
  }

  const review = await Review.create({
    transactionRequest: request._id,
    reviewer: req.user._id,
    reviewee: revieweeId,
    rating: Number(rating),
    comment: comment || '',
  });

  // Recalculate reviewee average rating
  const stats = await Review.aggregate([
    { $match: { reviewee: revieweeId } },
    {
      $group: {
        _id: '$reviewee',
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    await User.findByIdAndUpdate(revieweeId, {
      averageRating: Number(stats[0].avgRating.toFixed(2)),
      totalReviews: stats[0].count,
    });
  }

  res.status(201).json(new ApiResponse(201, { review }, 'Review submitted successfully'));
});

const getUserReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ reviewee: req.params.userId })
    .populate('reviewer', 'fullName college department profilePicture')
    .sort({ createdAt: -1 });

  res.status(200).json(new ApiResponse(200, { reviews }, 'Reviews fetched successfully'));
});

module.exports = { createReview, getUserReviews };
