const express = require('express');
const upload = require('../middleware/upload');
const asyncHandler = require('../utils/asyncHandler');
const requireAdminAuth = require('../middleware/auth');
const {
  getAllListings,
  getAdminListingById,
  updateListing,
  deleteListing,
} = require('../controllers/listingController');

const router = express.Router();

router.use(requireAdminAuth);

router.get('/', asyncHandler(getAllListings));
router.get('/:id', asyncHandler(getAdminListingById));
router.patch('/:id', upload.array('images', 10), asyncHandler(updateListing));
router.delete('/:id', asyncHandler(deleteListing));

module.exports = router;
