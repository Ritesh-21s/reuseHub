const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { updateProfileSchema, changePasswordSchema } = require('../validators/authValidator');

const getUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select(
    'fullName college department yearOfStudy profilePicture averageRating totalReviews completedTransactions createdAt'
  );
  if (!user) {
    throw new ApiError(404, 'Student profile not found.');
  }
  res.status(200).json(new ApiResponse(200, { user }, 'Profile fetched successfully'));
});

const updateProfile = asyncHandler(async (req, res) => {
  const parsed = updateProfileSchema.safeParse(req.body);
  if (!parsed.success) {
    const errors = parsed.error.issues.map((i) => i.message);
    throw new ApiError(400, errors[0], errors);
  }

  const allowedUpdates = {};
  const fields = ['fullName', 'college', 'department', 'yearOfStudy', 'phone'];
  for (const field of fields) {
    if (parsed.data[field] !== undefined) {
      allowedUpdates[field] = parsed.data[field];
    }
  }

  const updatedUser = await User.findByIdAndUpdate(
    req.user._id,
    { $set: allowedUpdates },
    { new: true, runValidators: true }
  ).select('-password');

  res.status(200).json(new ApiResponse(200, { user: updatedUser }, 'Profile updated successfully'));
});

const changePassword = asyncHandler(async (req, res) => {
  const parsed = changePasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    const errors = parsed.error.issues.map((i) => i.message);
    throw new ApiError(400, errors[0], errors);
  }

  const { currentPassword, newPassword } = parsed.data;
  const user = await User.findById(req.user._id).select('+password');

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new ApiError(400, 'Current password is incorrect.');
  }

  user.password = newPassword;
  await user.save();

  res.status(200).json(new ApiResponse(200, null, 'Password changed successfully'));
});

module.exports = { getUserProfile, updateProfile, changePassword };
