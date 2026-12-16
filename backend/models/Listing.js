const mongoose = require('mongoose');

const CATEGORIES = [
  'Books',
  'Electronics',
  'Laboratory Equipment',
  'Project Kits',
  'Stationery',
  'Calculators',
  'Computers and Accessories',
  'Tools and Components',
  'Other',
];

const CONDITIONS = ['Brand New', 'Like New', 'Good', 'Fair', 'Used'];
const LISTING_TYPES = ['sell', 'rent', 'exchange', 'lend'];
const LISTING_STATUSES = ['active', 'unavailable', 'sold', 'rented', 'completed'];

const listingSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Item name is required'],
      trim: true,
      minlength: [3, 'Item name must be at least 3 characters'],
      maxlength: [120, 'Item name cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: CATEGORIES,
      index: true,
    },
    brand: {
      type: String,
      trim: true,
      maxlength: [80, 'Brand cannot exceed 80 characters'],
      default: '',
    },
    condition: {
      type: String,
      required: [true, 'Condition is required'],
      enum: CONDITIONS,
    },
    listingType: {
      type: String,
      required: [true, 'Listing type is required'],
      enum: LISTING_TYPES,
      index: true,
    },
    status: {
      type: String,
      enum: LISTING_STATUSES,
      default: 'active',
      index: true,
    },
    images: {
      type: [
        {
          url: { type: String, required: true },
          publicId: { type: String, required: true },
          isPrimary: { type: Boolean, default: false },
        },
      ],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length >= 1 && arr.length <= 5,
        message: 'Please upload between 1 and 5 images',
      },
    },
    sellDetails: {
      price: { type: Number, min: 0 },
      originalPrice: { type: Number, min: 0 },
      negotiable: { type: Boolean, default: false },
    },
    rentDetails: {
      pricePerDay: { type: Number, min: 0 },
      pricePerWeek: { type: Number, min: 0 },
      securityDeposit: { type: Number, min: 0 },
      minDuration: { type: Number, min: 1 },
      maxDuration: { type: Number, min: 1 },
      availableFrom: { type: Date },
      availableTo: { type: Date },
    },
    exchangeDetails: {
      desiredItem: { type: String, trim: true },
      preferredCategory: { type: String, enum: [...CATEGORIES, ''] },
      exchangeConditions: { type: String, trim: true },
      additionalDescription: { type: String, trim: true },
    },
    lendDetails: {
      isFree: { type: Boolean, default: true },
      lendingPrice: { type: Number, min: 0, default: 0 },
      expectedDuration: { type: String, trim: true },
      securityDeposit: { type: Number, min: 0 },
    },
    pickupDetails: {
      college: { type: String, required: [true, 'College name is required'], trim: true },
      campusLocation: { type: String, required: [true, 'Campus location is required'], trim: true },
      preferredLocation: { type: String, required: [true, 'Preferred pickup location is required'], trim: true },
      instructions: { type: String, trim: true, default: '' },
    },
  },
  {
    timestamps: true,
  }
);

listingSchema.index({
  title: 'text',
  description: 'text',
  brand: 'text',
  category: 'text',
  'pickupDetails.college': 'text',
});

module.exports = mongoose.model('Listing', listingSchema);
module.exports.CATEGORIES = CATEGORIES;
module.exports.CONDITIONS = CONDITIONS;
module.exports.LISTING_TYPES = LISTING_TYPES;
module.exports.LISTING_STATUSES = LISTING_STATUSES;
