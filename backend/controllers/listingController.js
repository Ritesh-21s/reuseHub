const Listing = require('../models/Listing');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { createListingSchema } = require('../validators/listingValidator');
const { deleteMultipleImages } = require('../services/cloudinaryService');

const getListings = asyncHandler(async (req, res) => {
  const {
    search,
    listingType,
    category,
    condition,
    college,
    availability = 'active',
    minPrice,
    maxPrice,
    sort = 'recent',
    page = 1,
    limit = 12,
  } = req.query;

  const filter = {};

  if (availability === 'active') {
    filter.status = 'active';
  } else if (availability && availability !== 'all') {
    filter.status = availability;
  }

  if (listingType && listingType !== 'all') {
    filter.listingType = listingType;
  }

  if (category && category !== 'all') {
    filter.category = category;
  }

  if (condition && condition !== 'all') {
    filter.condition = condition;
  }

  if (college) {
    filter['pickupDetails.college'] = { $regex: college.trim(), $options: 'i' };
  }

  if (search && search.trim()) {
    const regex = { $regex: search.trim(), $options: 'i' };
    filter.$or = [
      { title: regex },
      { category: regex },
      { brand: regex },
      { 'pickupDetails.college': regex },
    ];
  }

  if (minPrice !== undefined && minPrice !== '' || maxPrice !== undefined && maxPrice !== '') {
    const priceCond = {};
    if (minPrice !== undefined && minPrice !== '') priceCond.$gte = Number(minPrice);
    if (maxPrice !== undefined && maxPrice !== '') priceCond.$lte = Number(maxPrice);

    filter.$and = filter.$and || [];
    filter.$and.push({
      $or: [
        { 'sellDetails.price': priceCond },
        { 'rentDetails.pricePerDay': priceCond },
        { 'lendDetails.lendingPrice': priceCond },
      ],
    });
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));
  const skip = (pageNum - 1) * limitNum;

  let sortOption = { createdAt: -1 };
  if (sort === 'price_asc') {
    sortOption = { 'sellDetails.price': 1, 'rentDetails.pricePerDay': 1, createdAt: -1 };
  } else if (sort === 'price_desc') {
    sortOption = { 'sellDetails.price': -1, 'rentDetails.pricePerDay': -1, createdAt: -1 };
  }

  const [listings, total] = await Promise.all([
    Listing.find(filter)
      .populate('owner', 'fullName college department profilePicture averageRating')
      .sort(sortOption)
      .skip(skip)
      .limit(limitNum),
    Listing.countDocuments(filter),
  ]);

  res.status(200).json(
    new ApiResponse(
      200,
      {
        listings,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(total / limitNum),
        },
      },
      'Listings fetched successfully'
    )
  );
});

const createListing = asyncHandler(async (req, res) => {
  const parsed = createListingSchema.safeParse(req.body);
  if (!parsed.success) {
    const errors = parsed.error.issues.map((i) => i.message);
    throw new ApiError(400, errors[0], errors);
  }

  const data = parsed.data;
  const hasPrimary = data.images.some((img) => img.isPrimary);
  if (!hasPrimary && data.images.length > 0) {
    data.images[0].isPrimary = true;
  }

  const listing = await Listing.create({
    ...data,
    owner: req.user._id,
  });

  const populated = await listing.populate(
    'owner',
    'fullName college department yearOfStudy profilePicture averageRating'
  );

  res.status(201).json(new ApiResponse(201, { listing: populated }, 'Listing published successfully'));
});

const getMyListings = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = { owner: req.user._id };
  if (status && status !== 'all') {
    filter.status = status;
  }

  const listings = await Listing.find(filter).sort({ createdAt: -1 });
  res.status(200).json(new ApiResponse(200, { listings }, 'My listings fetched successfully'));
});

const getListingById = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.id).populate(
    'owner',
    'fullName college department yearOfStudy profilePicture averageRating totalReviews completedTransactions createdAt'
  );

  if (!listing) {
    throw new ApiError(404, 'Listing not found.');
  }

  res.status(200).json(new ApiResponse(200, { listing }, 'Listing fetched successfully'));
});

const updateListing = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) {
    throw new ApiError(404, 'Listing not found.');
  }

  if (listing.owner.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You are not authorized to edit this listing.');
  }

  const parsed = createListingSchema.safeParse(req.body);
  if (!parsed.success) {
    const errors = parsed.error.issues.map((i) => i.message);
    throw new ApiError(400, errors[0], errors);
  }

  const updated = await Listing.findByIdAndUpdate(
    req.params.id,
    { $set: parsed.data },
    { new: true, runValidators: true }
  ).populate('owner', 'fullName college department yearOfStudy profilePicture averageRating');

  res.status(200).json(new ApiResponse(200, { listing: updated }, 'Listing updated successfully'));
});

const updateListingStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const allowed = ['active', 'unavailable', 'sold', 'rented', 'completed'];
  if (!allowed.includes(status)) {
    throw new ApiError(400, 'Invalid listing status.');
  }

  const listing = await Listing.findById(req.params.id);
  if (!listing) {
    throw new ApiError(404, 'Listing not found.');
  }

  if (listing.owner.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You are not authorized to modify this listing.');
  }

  listing.status = status;
  await listing.save();

  res.status(200).json(new ApiResponse(200, { listing }, 'Listing status updated'));
});

const deleteListing = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) {
    throw new ApiError(404, 'Listing not found.');
  }

  if (listing.owner.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You are not authorized to delete this listing.');
  }

  const publicIds = (listing.images || []).map((img) => img.publicId).filter(Boolean);
  await listing.deleteOne();
  await deleteMultipleImages(publicIds);

  res.status(200).json(new ApiResponse(200, null, 'Listing deleted successfully'));
});

module.exports = {
  getListings,
  createListing,
  getMyListings,
  getListingById,
  updateListing,
  updateListingStatus,
  deleteListing,
};
