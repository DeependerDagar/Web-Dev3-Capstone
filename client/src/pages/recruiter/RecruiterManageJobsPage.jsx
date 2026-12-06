import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Edit3, Trash2, Users, Eye, Globe, Archive } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { StatusBadge } from '../../components/Badges';
import { ConfirmModal, EmptyState } from '../../components/CommonUI';
import api, { getApiErrorMessage } from '../../services/api';
import { formatDate } from '../../utils/formatters';
import toast from 'react-hot-toast';

export function RecruiterManageJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/jobs/recruiter/my');
      setJobs(res.data?.data?.jobs || []);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const handleStatusChange = async (jobId, nextStatus) => {
    try {
      await api.patch(`/jobs/${jobId}/status`, { status: nextStatus });
      toast.success(`Listing marked as ${nextStatus}`);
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
      toast.success('Job listing deleted.');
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
      title="Manage Job Listings"
      subtitle="Publish drafts, close filled openings, edit details, or inspect applicants."
    >
      <div className="mb-5 flex justify-end">
        <Link to="/recruiter/jobs/create" className="btn-primary">
          <PlusCircle className="h-4 w-4" /> Post New Opening
        </Link>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="card h-24 animate-pulse bg-slate-100" />
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <EmptyState
          title="No job listings created yet"
          description="Post your first job or internship to start receiving candidate applications."
          action={
            <Link to="/recruiter/jobs/create" className="btn-primary">
              Post New Opening
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <div
              key={job._id}
              className="card flex flex-wrap items-center justify-between gap-4 p-5"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="font-display text-base font-bold text-[#142D5E]">{job.title}</h2>
                  <StatusBadge status={job.status} />
                </div>
                <p className="mt-1 text-xs text-[#64748B]">
                  {job.jobType} • {job.workMode} • {job.location} • Deadline:{' '}
                  {formatDate(job.deadline)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to={`/recruiter/applicants?jobId=${job._id}`}
                  className="btn-secondary py-1.5 text-xs"
                >
                  <Users className="h-3.5 w-3.5 text-[#2563EB]" />
                  Applicants ({job.applicantCount || 0})
                </Link>

                <Link to={`/jobs/${job._id}`} className="btn-secondary py-1.5 text-xs">
                  <Eye className="h-3.5 w-3.5" /> View
                </Link>

                <Link
                  to={`/recruiter/jobs/edit/${job._id}`}
                  className="btn-secondary py-1.5 text-xs"
                >
                  <Edit3 className="h-3.5 w-3.5" /> Edit
                </Link>

                {job.status !== 'Published' && (
                  <button
                    type="button"
                    onClick={() => handleStatusChange(job._id, 'Published')}
                    className="btn-primary py-1.5 text-xs"
                  >
                    <Globe className="h-3.5 w-3.5" /> Publish
                  </button>
                )}

                {job.status === 'Published' && (
                  <button
                    type="button"
                    onClick={() => handleStatusChange(job._id, 'Draft')}
                    className="btn-secondary py-1.5 text-xs"
                  >
                    Unpublish
                  </button>
                )}

                {job.status !== 'Closed' && (
                  <button
                    type="button"
                    onClick={() => handleStatusChange(job._id, 'Closed')}
                    className="btn-secondary py-1.5 text-xs"
                  >
                    <Archive className="h-3.5 w-3.5" /> Close
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setDeleteTarget(job)}
                  className="btn-secondary py-1.5 text-xs text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Job Listing"
        message={`Are you sure you want to permanently delete "${deleteTarget?.title}"? Associated applications and bookmarks will also be removed.`}
        confirmLabel="Delete Listing"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </DashboardLayout>
  );
}

export default RecruiterManageJobsPage;
