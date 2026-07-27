const Listing = require('../models/Listing');
const uploadFilesToCloudinary = require('../utils/uploadToCloudinary');

const MIN_YEARLY_RENT = 4000;

// Public: only approved listings, optionally filtered by serviceType
// deedNumber is intentionally excluded — it's ownership/ID document info, admin-only.
async function getPublicListings(req, res) {
  const { serviceType } = req.query;
  const filter = { status: 'approved' };
  if (serviceType === 'sale' || serviceType === 'rent') {
    filter.serviceType = serviceType;
  }
  const listings = await Listing.find(filter).select('-deedNumber').sort({ createdAt: -1 });
  res.json(listings);
}

// Public: single approved listing detail
async function getPublicListingById(req, res) {
  const listing = await Listing.findOne({ _id: req.params.id, status: 'approved' }).select('-deedNumber');
  if (!listing) {
    return res.status(404).json({ message: 'العقار غير موجود' });
  }
  res.json(listing);
}

// Public owner submission -> creates a pending listing
async function createListing(req, res) {
  const {
    serviceType,
    title,
    city,
    location,
    deedNumber,
    price,
    propertyType,
    rooms,
    furnished,
    description,
    ownerName,
    ownerPhone,
  } = req.body;

  if (
    !serviceType ||
    !city ||
    !location ||
    !deedNumber ||
    !price ||
    !propertyType ||
    !description ||
    !ownerName ||
    !ownerPhone
  ) {
    return res.status(400).json({ message: 'الرجاء تعبئة جميع الحقول المطلوبة' });
  }

  if (!/^\d{10,20}$/.test(deedNumber)) {
    return res.status(400).json({ message: 'رقم الصك يجب أن يتكون من 10 إلى 20 رقمًا' });
  }

  if (serviceType === 'rent' && Number(price) < MIN_YEARLY_RENT) {
    return res.status(400).json({
      message: `السعر يُدخل كسعر سنوي، ويجب ألا يقل عن ${MIN_YEARLY_RENT} ريال`,
    });
  }

  const images = await uploadFilesToCloudinary(req.files);

  const listing = await Listing.create({
    serviceType,
    title: title && title.trim() ? title.trim() : `${propertyType} في ${location}`,
    images,
    city,
    location,
    deedNumber,
    price: Number(price),
    propertyType,
    rooms: rooms ? Number(rooms) : null,
    furnished: propertyType === 'شقة' && furnished ? furnished : null,
    description,
    ownerName,
    ownerPhone,
    status: 'pending',
  });

  res.status(201).json(listing);
}

// Admin: all listings regardless of status
async function getAllListings(req, res) {
  const { status } = req.query;
  const filter = {};
  if (status) filter.status = status;
  const listings = await Listing.find(filter).sort({ createdAt: -1 });
  res.json(listings);
}

async function getAdminListingById(req, res) {
  const listing = await Listing.findById(req.params.id);
  if (!listing) return res.status(404).json({ message: 'العقار غير موجود' });
  res.json(listing);
}

// Admin: update status and/or edit fields
async function updateListing(req, res) {
  const listing = await Listing.findById(req.params.id);
  if (!listing) return res.status(404).json({ message: 'العقار غير موجود' });

  if (req.body.deedNumber && !/^\d{10,20}$/.test(req.body.deedNumber)) {
    return res.status(400).json({ message: 'رقم الصك يجب أن يتكون من 10 إلى 20 رقمًا' });
  }

  const editableFields = [
    'title',
    'city',
    'location',
    'deedNumber',
    'price',
    'propertyType',
    'rooms',
    'furnished',
    'description',
    'ownerName',
    'ownerPhone',
    'serviceType',
    'status',
  ];

  for (const field of editableFields) {
    if (req.body[field] !== undefined && req.body[field] !== '') {
      listing[field] = field === 'price' || field === 'rooms' ? Number(req.body[field]) : req.body[field];
    }
  }

  if (req.files && req.files.length > 0) {
    const newImages = await uploadFilesToCloudinary(req.files);
    listing.images = [...listing.images, ...newImages];
  }

  await listing.save();
  res.json(listing);
}

async function deleteListing(req, res) {
  const listing = await Listing.findByIdAndDelete(req.params.id);
  if (!listing) return res.status(404).json({ message: 'العقار غير موجود' });
  res.json({ message: 'تم الحذف' });
}

module.exports = {
  getPublicListings,
  getPublicListingById,
  createListing,
  getAllListings,
  getAdminListingById,
  updateListing,
  deleteListing,
};
