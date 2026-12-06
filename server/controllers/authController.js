import crypto from 'crypto';
import User from '../models/User.js';
import CandidateProfile from '../models/CandidateProfile.js';
import Company from '../models/Company.js';
import Notification from '../models/Notification.js';
import config from '../config/env.js';
import { AppError, asyncHandler } from '../utils/appError.js';
import { COOKIE_NAME, getCookieOptions, signAuthToken } from '../utils/jwt.js';

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role = 'Candidate' } = req.body;

  if (role === 'Admin') {
    throw new AppError('Public registration as Administrator is not permitted.', 403);
  }
  if (!['Candidate', 'Recruiter'].includes(role)) {
    throw new AppError('Role must be either Candidate or Recruiter.', 400);
  }

  const existing = await User.findOne({ email: email.toLowerCase().trim() });
  if (existing) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const passwordHash = await User.hashPassword(password);
  const user = await User.create({
    name: name.trim(),
    email: email.toLowerCase().trim(),
    passwordHash,
    role,
  });

  if (role === 'Candidate') {
    await CandidateProfile.create({ userId: user._id });
  }

  const token = signAuthToken(user);
  res.cookie(COOKIE_NAME, token, getCookieOptions());

  res.status(201).json({
    success: true,
    message: 'Registration successful.',
    data: {
      user,
      token,
    },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+passwordHash');
  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }

  if (user.accountStatus === 'Suspended') {
    throw new AppError('Your account has been suspended. Please contact support.', 403);
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new AppError('Invalid email or password.', 401);
  }

  const token = signAuthToken(user);
  res.cookie(COOKIE_NAME, token, getCookieOptions());

  const safeUser = user.toJSON();
  let company = null;
  if (user.role === 'Recruiter') {
    company = await Company.findOne({ ownerId: user._id });
  }

  res.status(200).json({
    success: true,
    message: 'Logged in successfully.',
    data: {
      user: safeUser,
      company,
      token,
    },
  });
});

export const logout = asyncHandler(async (_req, res) => {
  res.clearCookie(COOKIE_NAME, {
    ...getCookieOptions(),
    maxAge: undefined,
  });

  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
});

export const getMe = asyncHandler(async (req, res) => {
  const user = req.user;
  let candidateProfile = null;
  let company = null;

  if (user.role === 'Candidate') {
    candidateProfile = await CandidateProfile.findOne({ userId: user._id });
  } else if (user.role === 'Recruiter') {
    company = await Company.findOne({ ownerId: user._id });
  }

  const unreadNotifications = await Notification.countDocuments({
    recipientId: user._id,
    readAt: null,
  });

  res.status(200).json({
    success: true,
    data: {
      user,
      candidateProfile,
      company,
      unreadNotifications,
    },
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email: email.toLowerCase().trim() });

  // Always return neutral message to avoid user enumeration
  if (!user) {
    return res.status(200).json({
      success: true,
      message: 'If an account matches that email, password reset instructions have been prepared.',
    });
  }

  const rawToken = crypto.randomBytes(24).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

  user.resetPasswordTokenHash = tokenHash;
  user.resetPasswordExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
  await user.save();

  res.status(200).json({
    success: true,
    message: 'If an account matches that email, password reset instructions have been prepared.',
    ...(config.env === 'development'
      ? {
          devResetToken: rawToken,
          devNote: 'Development mode only: use this token on the Reset Password page (valid 15 minutes).',
        }
      : {}),
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token, newPassword } = req.body;
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    resetPasswordTokenHash: tokenHash,
    resetPasswordExpiresAt: { $gt: new Date() },
  }).select('+passwordHash +resetPasswordTokenHash +resetPasswordExpiresAt');

  if (!user) {
    throw new AppError('Invalid or expired password reset token.', 400);
  }

  user.passwordHash = await User.hashPassword(newPassword);
  user.resetPasswordTokenHash = undefined;
  user.resetPasswordExpiresAt = undefined;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Password has been reset successfully. You can now log in.',
  });
});
