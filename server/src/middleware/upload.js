const multer = require('multer');

// Memory storage: files stay as in-memory buffers just long enough to be
// streamed to Cloudinary (see utils/uploadToCloudinary.js). Serverless
// functions have a read-only filesystem, so disk storage isn't an option here.
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('يسمح فقط برفع ملفات الصور'));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 8 * 1024 * 1024, files: 10 },
});

module.exports = upload;
