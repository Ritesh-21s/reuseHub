const express = require('express');
const {
  getListings,
  createListing,
  getMyListings,
  getListingById,
  updateListing,
  updateListingStatus,
  deleteListing,
} = require('../controllers/listingController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', getListings);
router.get('/my', protect, getMyListings);
router.get('/:id', getListingById);
router.post('/', protect, createListing);
router.put('/:id', protect, updateListing);
router.patch('/:id/status', protect, updateListingStatus);
router.delete('/:id', protect, deleteListing);

module.exports = router;
