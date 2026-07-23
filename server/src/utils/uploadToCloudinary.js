const cloudinary = require('../config/cloudinary');

function uploadBuffer(buffer) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'bin-nemshah-listings' },
      (err, result) => {
        if (err) return reject(err);
        resolve(result.secure_url);
      }
    );
    stream.end(buffer);
  });
}

// Uploads an array of multer memory-storage files (req.files) to Cloudinary
// and returns their secure URLs in the same order.
function uploadFilesToCloudinary(files) {
  return Promise.all((files || []).map((file) => uploadBuffer(file.buffer)));
}

module.exports = uploadFilesToCloudinary;
