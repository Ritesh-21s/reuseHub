const cloudinary = require('../config/cloudinary');

const uploadImageBuffer = (buffer, folder = 'reusehub/listings') => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [{ quality: 'auto', fetch_format: 'auto' }],
      },
      (error, result) => {
        if (error) return reject(error);
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    );
    stream.end(buffer);
  });
};

const deleteCloudinaryImage = async (publicId) => {
  if (!publicId) return null;
  try {
    return await cloudinary.uploader.destroy(publicId);
  } catch (err) {
    console.error(`Failed to delete Cloudinary image ${publicId}:`, err.message);
    return null;
  }
};

const deleteMultipleImages = async (publicIds = []) => {
  if (!Array.isArray(publicIds) || publicIds.length === 0) return;
  await Promise.allSettled(publicIds.map((id) => deleteCloudinaryImage(id)));
};

module.exports = {
  uploadImageBuffer,
  deleteCloudinaryImage,
  deleteMultipleImages,
};
