const Report = require('../models/Report');
const Listing = require('../models/Listing');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

const createReport = asyncHandler(async (req, res) => {
  const { listingId, reason, description } = req.body;

  const listing = await Listing.findById(listingId);
  if (!listing) {
    throw new ApiError(404, 'Listing not found.');
  }

  const report = await Report.create({
    listing: listing._id,
    reporter: req.user._id,
    reason,
    description: description || '',
  });

  res.status(201).json(new ApiResponse(201, { report }, 'Report submitted. Thank you.'));
});

module.exports = { createReport };
