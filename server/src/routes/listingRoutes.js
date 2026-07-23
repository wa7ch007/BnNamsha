const express = require('express');
const upload = require('../middleware/upload');
const asyncHandler = require('../utils/asyncHandler');
const {
  getPublicListings,
  getPublicListingById,
  createListing,
} = require('../controllers/listingController');

const router = express.Router();

router.get('/', asyncHandler(getPublicListings));
router.get('/:id', asyncHandler(getPublicListingById));
router.post('/', upload.array('images', 10), asyncHandler(createListing));

module.exports = router;
