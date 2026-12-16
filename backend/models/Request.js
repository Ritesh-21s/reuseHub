const mongoose = require('mongoose');

const requestSchema = new mongoose.Schema(
  {
    listing: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Listing',
      required: true,
      index: true,
    },
    requester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    requestType: {
      type: String,
      enum: ['rent', 'exchange', 'lend'],
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'cancelled', 'completed'],
      default: 'pending',
      index: true,
    },
    rentPeriod: {
      startDate: { type: Date },
      returnDate: { type: Date },
    },
    exchangeOffer: {
      offeredItem: { type: String, trim: true },
      description: { type: String, trim: true },
      images: [{ url: String, publicId: String }],
    },
    lendPeriod: {
      borrowDate: { type: Date },
      expectedReturnDate: { type: Date },
    },
    message: {
      type: String,
      trim: true,
      maxlength: [1000, 'Message cannot exceed 1000 characters'],
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Request', requestSchema);
