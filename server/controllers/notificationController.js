import Notification from '../models/Notification.js';
import { AppError, asyncHandler } from '../utils/appError.js';

export const getMyNotifications = asyncHandler(async (req, res) => {
  const { unreadOnly = 'false', page = 1, limit = 20 } = req.query;
  const query = { recipientId: req.user._id };
  if (unreadOnly === 'true') {
    query.readAt = null;
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const pageSize = Math.min(50, Math.max(1, Number(limit) || 20));
  const skip = (pageNum - 1) * pageSize;

  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find(query).sort({ createdAt: -1 }).skip(skip).limit(pageSize),
    Notification.countDocuments(query),
    Notification.countDocuments({ recipientId: req.user._id, readAt: null }),
  ]);

  res.status(200).json({
    success: true,
    data: {
      notifications,
      unreadCount,
      pagination: {
        total,
        page: pageNum,
        limit: pageSize,
        totalPages: Math.ceil(total / pageSize) || 1,
      },
    },
  });
});

export const markNotificationRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOne({
    _id: req.params.id,
    recipientId: req.user._id,
  });

  if (!notification) {
    throw new AppError('Notification not found.', 404);
  }

  if (!notification.readAt) {
    notification.readAt = new Date();
    await notification.save();
  }

  res.status(200).json({
    success: true,
    message: 'Notification marked as read.',
    data: { notification },
  });
});

export const markAllNotificationsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany(
    { recipientId: req.user._id, readAt: null },
    { $set: { readAt: new Date() } }
  );

  res.status(200).json({
    success: true,
    message: 'All notifications marked as read.',
  });
});
