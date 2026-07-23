const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema(
  {
    serviceType: {
      type: String,
      enum: ['sale', 'rent'],
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    images: {
      // relative paths under /uploads, e.g. "/uploads/listing-abc-1.jpg"
      type: [String],
      default: [],
    },
    location: {
      type: String,
      required: true,
      trim: true,
    },
    price: {
      type: Number,
      required: true,
    },
    propertyType: {
      type: String,
      enum: ['شقة', 'فيلا', 'أرض', 'محل'],
      required: true,
    },
    rooms: {
      type: Number,
      default: null,
    },
    furnished: {
      // only meaningful when propertyType is "شقة"
      type: String,
      enum: ['مفروش', 'غير مفروش', null],
      default: null,
    },
    description: {
      type: String,
      required: true,
    },
    ownerName: {
      type: String,
      required: true,
      trim: true,
    },
    ownerPhone: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Listing', listingSchema);
