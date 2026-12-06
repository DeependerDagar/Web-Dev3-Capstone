import Notification from '../models/Notification.js';

/**
 * Persists a notification in MongoDB triggered by real backend events.
 */
export async function createNotification({
  recipientId,
  title,
  message,
  notificationType = 'System',
  relatedEntityId = null,
  link = '',
}) {
  if (!recipientId || !title || !message) return null;
  return Notification.create({
    recipientId,
    title,
    message,
    notificationType,
    relatedEntityId,
    link,
  });
}
