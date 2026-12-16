const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { registerSchema, loginSchema } = require('../validators/authValidator');

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

const sanitizeUser = (user) => ({
  _id: user._id,
  fullName: user.fullName,
  email: user.email,
  college: user.college,
  department: user.department,
  yearOfStudy: user.yearOfStudy,
  phone: user.phone,
  profilePicture: user.profilePicture,
  averageRating: user.averageRating,
  totalReviews: user.totalReviews,
  completedTransactions: user.completedTransactions,
  createdAt: user.createdAt,
});

const register = asyncHandler(async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    const errors = parsed.error.issues.map((i) => i.message);
    throw new ApiError(400, errors[0], errors);
  }

  const { fullName, email, password, college, department, yearOfStudy, phone } = parsed.data;

  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const user = await User.create({
    fullName,
    email,
    password,
    college,
    department,
    yearOfStudy,
    phone: phone || '',
  });

  const token = generateToken(user._id);

  res.status(201).json(
    new ApiResponse(201, { user: sanitizeUser(user), token }, 'Registration successful')
  );
});

const login = asyncHandler(async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    const errors = parsed.error.issues.map((i) => i.message);
    throw new ApiError(400, errors[0], errors);
  }

  const { email, password } = parsed.data;

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const token = generateToken(user._id);

  res.status(200).json(
    new ApiResponse(200, { user: sanitizeUser(user), token }, 'Login successful')
  );
});

const logout = asyncHandler(async (req, res) => {
  res.status(200).json(new ApiResponse(200, null, 'Logged out successfully'));
});

const getMe = asyncHandler(async (req, res) => {
  res.status(200).json(new ApiResponse(200, { user: req.user }, 'User fetched successfully'));
});

module.exports = { register, login, logout, getMe };
