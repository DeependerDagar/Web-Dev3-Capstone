import { useEffect, useState, useCallback } from 'react';
import { Search, ShieldOff, ShieldCheck } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { StatusBadge } from '../../components/Badges';
import { ConfirmModal, Pagination } from '../../components/CommonUI';
import api, { getApiErrorMessage } from '../../services/api';
import { formatDate } from '../../utils/formatters';
import toast from 'react-hot-toast';

export function AdminUsersPage() {
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(1);

  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [targetUser, setTargetUser] = useState(null);
  const [updating, setUpdating] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/users', {
        params: { role, status, keyword, page, limit: 15 },
      });
      setUsers(res.data?.data?.users || []);
      setPagination(res.data?.data?.pagination || { page: 1, totalPages: 1 });
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [role, status, keyword, page]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleConfirmToggle = async () => {
    if (!targetUser) return;
    const nextStatus = targetUser.accountStatus === 'Active' ? 'Suspended' : 'Active';
    setUpdating(true);
    try {
      await api.patch(`/admin/users/${targetUser._id}/status`, { accountStatus: nextStatus });
      toast.success(`User account ${nextStatus.toLowerCase()}.`);
      setUsers((prev) =>
        prev.map((u) => (u._id === targetUser._id ? { ...u, accountStatus: nextStatus } : u))
      );
      setTargetUser(null);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setUpdating(false);
    }
  };

  return (
    <DashboardLayout
      title="User Management"
      subtitle="View all registered candidates, recruiters, and manage account access."
    >
      <div className="mb-5 grid gap-3 sm:grid-cols-3 max-w-4xl">
        <div className="relative">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-[#64748B]" />
          <input
            type="text"
            value={keyword}
            onChange={(e) => {
              setPage(1);
              setKeyword(e.target.value);
            }}
            placeholder="Search name or email..."
            className="input-field pl-10"
          />
        </div>
        <select
          value={role}
          onChange={(e) => {
            setPage(1);
            setRole(e.target.value);
          }}
          className="input-field"
        >
          <option value="">All Roles</option>
          <option value="Candidate">Candidate</option>
          <option value="Recruiter">Recruiter</option>
          <option value="Admin">Admin</option>
        </select>
        <select
          value={status}
          onChange={(e) => {
            setPage(1);
            setStatus(e.target.value);
          }}
          className="input-field"
        >
          <option value="">All Account Statuses</option>
          <option value="Active">Active</option>
          <option value="Suspended">Suspended</option>
        </select>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-[#64748B]">
              <tr>
                <th className="px-5 py-3">User</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3">Joined</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-[#64748B]">
                    Loading users...
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u._id}>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-[#142D5E]">{u.name}</p>
                      <p className="text-xs text-[#64748B]">{u.email}</p>
                    </td>
                    <td className="px-5 py-3.5 font-medium text-[#172033]">{u.role}</td>
                    <td className="px-5 py-3.5 text-xs text-[#64748B]">{formatDate(u.createdAt)}</td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={u.accountStatus} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {u.role !== 'Admin' ? (
                        <button
                          type="button"
                          onClick={() => setTargetUser(u)}
                          className={`btn-secondary py-1.5 text-xs ${
                            u.accountStatus === 'Active' ? 'text-rose-600' : 'text-[#16A34A]'
                          }`}
                        >
                          {u.accountStatus === 'Active' ? (
                            <>
                              <ShieldOff className="h-3.5 w-3.5" /> Suspend
                            </>
                          ) : (
                            <>
                              <ShieldCheck className="h-3.5 w-3.5" /> Reactivate
                            </>
                          )}
                        </button>
                      ) : (
                        <span className="text-xs text-[#64748B]">Protected</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Pagination
        page={pagination.page}
        totalPages={pagination.totalPages}
        onPageChange={setPage}
      />

      <ConfirmModal
        open={Boolean(targetUser)}
        title={targetUser?.accountStatus === 'Active' ? 'Suspend User Account' : 'Reactivate User Account'}
        message={`Are you sure you want to ${
          targetUser?.accountStatus === 'Active' ? 'suspend' : 'reactivate'
        } ${targetUser?.name} (${targetUser?.email})?`}
        confirmLabel={targetUser?.accountStatus === 'Active' ? 'Suspend Account' : 'Reactivate'}
        danger={targetUser?.accountStatus === 'Active'}
        loading={updating}
        onConfirm={handleConfirmToggle}
        onCancel={() => setTargetUser(null)}
      />
    </DashboardLayout>
  );
}

export default AdminUsersPage;
