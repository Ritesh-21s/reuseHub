const Wishlist = require('../models/Wishlist');
const Listing = require('../models/Listing');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

const getWishlist = asyncHandler(async (req, res) => {
  const items = await Wishlist.find({ user: req.user._id })
    .populate({
      path: 'listing',
      populate: {
        path: 'owner',
        select: 'fullName college department profilePicture averageRating',
      },
    })
    .sort({ createdAt: -1 });

  const validItems = items.filter((item) => item.listing !== null);
  res.status(200).json(new ApiResponse(200, { items: validItems }, 'Wishlist fetched successfully'));
});

const addToWishlist = asyncHandler(async (req, res) => {
  const { listingId } = req.params;
  const listing = await Listing.findById(listingId);
  if (!listing) {
    throw new ApiError(404, 'Listing not found.');
  }

  const existing = await Wishlist.findOne({ user: req.user._id, listing: listingId });
  if (existing) {
    return res.status(200).json(new ApiResponse(200, { item: existing }, 'Already in wishlist'));
  }

  const item = await Wishlist.create({ user: req.user._id, listing: listingId });
  res.status(201).json(new ApiResponse(201, { item }, 'Added to wishlist'));
});

const removeFromWishlist = asyncHandler(async (req, res) => {
  const { listingId } = req.params;
  await Wishlist.findOneAndDelete({ user: req.user._id, listing: listingId });
  res.status(200).json(new ApiResponse(200, null, 'Removed from wishlist'));
});

module.exports = { getWishlist, addToWishlist, removeFromWishlist };
