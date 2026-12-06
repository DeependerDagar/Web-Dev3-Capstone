import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Flag, Check, Trash2 } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { StatusBadge } from '../../components/Badges';
import { ConfirmModal, EmptyState, Pagination } from '../../components/CommonUI';
import api, { getApiErrorMessage } from '../../services/api';
import { formatDate } from '../../utils/formatters';
import toast from 'react-hot-toast';

export function AdminReportsPage() {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [reports, setReports] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [notesMap, setNotesMap] = useState({});
  const [removeTarget, setRemoveTarget] = useState(null);
  const [acting, setActing] = useState(false);

  const loadReports = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/reports', { params: { status, page, limit: 15 } });
      setReports(res.data?.data?.reports || []);
      setPagination(res.data?.data?.pagination || { page: 1, totalPages: 1 });
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [status, page]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const handleDismiss = async (reportId) => {
    setActing(true);
    try {
      await api.patch(`/admin/reports/${reportId}`, {
        action: 'Dismiss',
        adminNotes: notesMap[reportId] || 'Reviewed and dismissed.',
      });
      toast.success('Report dismissed.');
      await loadReports();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setActing(false);
    }
  };

  const handleConfirmRemoveListing = async () => {
    if (!removeTarget) return;
    setActing(true);
    try {
      await api.patch(`/admin/reports/${removeTarget._id}`, {
        action: 'RemoveListing',
        adminNotes: notesMap[removeTarget._id] || 'Removed due to policy report.',
      });
      toast.success('Reported job listing removed.');
      setRemoveTarget(null);
      await loadReports();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setActing(false);
    }
  };

  return (
    <DashboardLayout
      title="Report Management"
      subtitle="Investigate flagged job listings, dismiss false reports, or remove inappropriate posts."
    >
      <div className="mb-5 flex flex-wrap gap-2">
        {['', 'Pending', 'Dismissed', 'Listing Removed'].map((st) => (
          <button
            key={st || 'All'}
            type="button"
            onClick={() => {
              setPage(1);
              setStatus(st);
            }}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold ${
              status === st
                ? 'bg-[#142D5E] text-white'
                : 'border border-slate-200 bg-white text-[#64748B]'
            }`}
          >
            {st || 'All Reports'}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="card h-28 animate-pulse bg-slate-100" />
          ))}
        </div>
      ) : reports.length === 0 ? (
        <EmptyState
          icon={Flag}
          title="No reports found"
          description="No job reports match the current filter."
        />
      ) : (
        <div className="space-y-4">
          {reports.map((rep) => (
            <div key={rep._id} className="card p-6 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="font-display text-base font-bold text-[#142D5E]">
                      {rep.jobId ? rep.jobId.title : 'Listing Already Removed'}
                    </h2>
                    <StatusBadge status={rep.status} />
                  </div>
                  <p className="mt-1 text-xs text-[#64748B]">
                    Reason: <strong className="text-rose-700">{rep.reason}</strong> • Reported by{' '}
                    {rep.reporterId?.name} ({rep.reporterId?.email}) on {formatDate(rep.createdAt)}
                  </p>
                </div>

                {rep.jobId && (
                  <Link to={`/jobs/${rep.jobId._id}`} className="btn-secondary py-1.5 text-xs">
                    Inspect Listing
                  </Link>
                )}
              </div>

              <p className="rounded-xl bg-slate-50 p-3.5 text-sm text-[#172033]">
                {rep.description}
              </p>

              {rep.status === 'Pending' ? (
                <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3">
                  <input
                    type="text"
                    value={notesMap[rep._id] || ''}
                    onChange={(e) => setNotesMap({ ...notesMap, [rep._id]: e.target.value })}
                    placeholder="Admin resolution notes..."
                    className="input-field max-w-md py-2 text-xs"
                  />
                  <button
                    type="button"
                    disabled={acting}
                    onClick={() => handleDismiss(rep._id)}
                    className="btn-secondary py-2 text-xs"
                  >
                    <Check className="h-3.5 w-3.5 text-[#16A34A]" /> Dismiss Report
                  </button>
                  {rep.jobId && (
                    <button
                      type="button"
                      disabled={acting}
                      onClick={() => setRemoveTarget(rep)}
                      className="btn-danger py-2 text-xs"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remove Job Listing
                    </button>
                  )}
                </div>
              ) : (
                rep.adminNotes && (
                  <p className="text-xs text-[#64748B]">
                    <strong>Resolution Note:</strong> {rep.adminNotes}
                  </p>
                )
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

      <ConfirmModal
        open={Boolean(removeTarget)}
        title="Remove Reported Job Listing"
        message={`Removing "${removeTarget?.jobId?.title}" will permanently delete the listing and notify the recruiter. Proceed?`}
        confirmLabel="Remove Listing"
        loading={acting}
        onConfirm={handleConfirmRemoveListing}
        onCancel={() => setRemoveTarget(null)}
      />
    </DashboardLayout>
  );
}

export default AdminReportsPage;
