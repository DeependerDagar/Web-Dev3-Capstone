import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, Check } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { EmptyState, Pagination } from '../components/CommonUI';
import api, { getApiErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils/formatters';
import toast from 'react-hot-toast';

export function NotificationsPage() {
  const { setUnreadNotifications } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/notifications', { params: { page, limit: 15 } });
      const data = res.data?.data;
      setNotifications(data?.notifications || []);
      setUnreadCount(data?.unreadCount || 0);
      setUnreadNotifications(data?.unreadCount || 0);
      setPagination(data?.pagination || { page: 1, totalPages: 1 });
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, setUnreadNotifications]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const handleMarkRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, readAt: new Date().toISOString() } : n))
      );
      setUnreadCount((c) => {
        const next = Math.max(0, c - 1);
        setUnreadNotifications(next);
        return next;
      });
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setNotifications((prev) =>
        prev.map((n) => ({ ...n, readAt: n.readAt || new Date().toISOString() }))
      );
      setUnreadCount(0);
      setUnreadNotifications(0);
      toast.success('All notifications marked as read');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <DashboardLayout
      title="Notification Center"
      subtitle="Real-time updates triggered by applications, status changes, interviews, and reviews."
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[#64748B]">
          Unread notifications: <strong className="text-[#142D5E]">{unreadCount}</strong>
        </p>
        {unreadCount > 0 && (
          <button type="button" onClick={handleMarkAllRead} className="btn-secondary text-xs">
            <CheckCheck className="h-4 w-4 text-[#2563EB]" /> Mark All as Read
          </button>
        )}
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="card h-20 animate-pulse bg-slate-100" />
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications yet"
          description="You will be notified here when your applications or listings receive activity."
        />
      ) : (
        <div className="space-y-3 max-w-4xl">
          {notifications.map((n) => (
            <div
              key={n._id}
              className={`card flex flex-wrap items-start justify-between gap-4 p-4 ${
                n.readAt ? 'bg-white' : 'border-[#2563EB]/40 bg-[#EFF6FF]/40'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {!n.readAt && (
                    <span className="h-2 w-2 rounded-full bg-[#2563EB]" title="Unread" />
                  )}
                  <h3 className="text-sm font-bold text-[#142D5E]">{n.title}</h3>
                  <span className="text-xs text-[#64748B]">• {formatDate(n.createdAt)}</span>
                </div>
                <p className="text-sm text-[#172033]">{n.message}</p>
                {n.link && (
                  <Link
                    to={n.link}
                    className="inline-block text-xs font-semibold text-[#2563EB] hover:underline"
                  >
                    Open related page →
                  </Link>
                )}
              </div>

              {!n.readAt && (
                <button
                  type="button"
                  onClick={() => handleMarkRead(n._id)}
                  className="btn-secondary py-1.5 text-xs"
                >
                  <Check className="h-3.5 w-3.5" /> Mark Read
                </button>
              )}
            </div>
          ))}

          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={setPage}
          />
        </div>
      )}
    </DashboardLayout>
  );
}

export default NotificationsPage;
