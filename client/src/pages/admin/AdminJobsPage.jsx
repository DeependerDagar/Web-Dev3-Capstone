import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Eye, Search } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { StatusBadge, VerifiedBadge } from '../../components/Badges';
import { ConfirmModal, Pagination } from '../../components/CommonUI';
import api, { getApiErrorMessage } from '../../services/api';
import { formatDate } from '../../utils/formatters';
import toast from 'react-hot-toast';

export function AdminJobsPage() {
  const [keyword, setKeyword] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/jobs', { params: { keyword, status, page, limit: 15 } });
      setJobs(res.data?.data?.jobs || []);
      setPagination(res.data?.data?.pagination || { page: 1, totalPages: 1 });
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [keyword, status, page]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const handleStatusChange = async (jobId, nextStatus) => {
    try {
      await api.patch(`/admin/jobs/${jobId}/status`, { status: nextStatus });
      toast.success(`Job status updated to ${nextStatus}`);
      setJobs((prev) => prev.map((j) => (j._id === jobId ? { ...j, status: nextStatus } : j)));
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/jobs/${deleteTarget._id}`);
      toast.success('Job listing removed.');
      setJobs((prev) => prev.filter((j) => j._id !== deleteTarget._id));
      setDeleteTarget(null);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardLayout
      title="Job Listing Management"
      subtitle="Monitor all job and internship listings across the platform."
    >
      <div className="mb-5 grid gap-3 sm:grid-cols-2 max-w-2xl">
        <div className="relative">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-[#64748B]" />
          <input
            type="text"
            value={keyword}
            onChange={(e) => {
              setPage(1);
              setKeyword(e.target.value);
            }}
            placeholder="Search job title or location..."
            className="input-field pl-10"
          />
        </div>
        <select
          value={status}
          onChange={(e) => {
            setPage(1);
            setStatus(e.target.value);
          }}
          className="input-field"
        >
          <option value="">All Statuses</option>
          <option value="Published">Published</option>
          <option value="Draft">Draft</option>
          <option value="Closed">Closed</option>
        </select>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-[#64748B]">
              <tr>
                <th className="px-5 py-3">Listing</th>
                <th className="px-5 py-3">Company</th>
                <th className="px-5 py-3">Type</th>
                <th className="px-5 py-3">Deadline</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-[#64748B]">
                    Loading listings...
                  </td>
                </tr>
              ) : (
                jobs.map((j) => (
                  <tr key={j._id}>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-[#142D5E]">{j.title}</p>
                      <p className="text-xs text-[#64748B]">{j.location}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[#172033]">{j.companyId?.companyName}</span>
                        <VerifiedBadge status={j.companyId?.verificationStatus} compact />
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#64748B]">{j.jobType}</td>
                    <td className="px-5 py-3.5 text-xs text-[#64748B]">{formatDate(j.deadline)}</td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={j.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link to={`/jobs/${j._id}`} className="btn-secondary py-1 px-2.5 text-xs">
                          <Eye className="h-3.5 w-3.5" />
                        </Link>
                        {j.status === 'Published' ? (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(j._id, 'Closed')}
                            className="btn-secondary py-1 px-2.5 text-xs"
                          >
                            Close
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(j._id, 'Published')}
                            className="btn-secondary py-1 px-2.5 text-xs"
                          >
                            Publish
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(j)}
                          className="btn-secondary py-1 px-2.5 text-xs text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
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
        open={Boolean(deleteTarget)}
        title="Remove Job Listing"
        message={`Permanently delete "${deleteTarget?.title}"?`}
        confirmLabel="Remove Listing"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </DashboardLayout>
  );
}

export default AdminJobsPage;
