const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { uploadImageBuffer, deleteCloudinaryImage, deleteMultipleImages } = require('../services/cloudinaryService');

const uploadImages = asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    throw new ApiError(400, 'Please select at least one image to upload.');
  }

  if (req.files.length > 5) {
    throw new ApiError(400, 'Maximum 5 images allowed per listing.');
  }

  const uploaded = [];
  try {
    for (const file of req.files) {
      const result = await uploadImageBuffer(file.buffer, 'reusehub/listings');
      uploaded.push(result);
    }
  } catch (err) {
    // Clean up any partial uploads on failure
    await deleteMultipleImages(uploaded.map((img) => img.publicId));
    throw new ApiError(500, `Image upload failed: ${err.message}`);
  }

  res.status(201).json(new ApiResponse(201, { images: uploaded }, 'Images uploaded successfully'));
});

const deleteImage = asyncHandler(async (req, res) => {
  const publicId = decodeURIComponent(req.params.publicId || '');
  if (!publicId) {
    throw new ApiError(400, 'Image publicId is required.');
  }

  await deleteCloudinaryImage(publicId);
  res.status(200).json(new ApiResponse(200, null, 'Image deleted successfully'));
});

module.exports = { uploadImages, deleteImage };
