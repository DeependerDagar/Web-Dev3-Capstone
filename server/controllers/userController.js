import User from '../models/User.js';
import { AppError, asyncHandler } from '../utils/appError.js';

export const updateAccount = asyncHandler(async (req, res) => {
  const { name } = req.body;
  const user = await User.findById(req.user._id);
  if (!user) {
    throw new AppError('User not found.', 404);
  }

  if (name) {
    user.name = name.trim();
  }
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Account settings updated.',
    data: { user },
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+passwordHash');

  if (!user) {
    throw new AppError('User not found.', 404);
  }

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new AppError('Current password is incorrect.', 400);
  }

  user.passwordHash = await User.hashPassword(newPassword);
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Password updated successfully.',
  });
});
