import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Calendar, ArrowRight } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import CompanyLogo from '../../components/CompanyLogo';
import { StatusBadge } from '../../components/Badges';
import { EmptyState, Pagination } from '../../components/CommonUI';
import api, { getApiErrorMessage } from '../../services/api';
import { formatDate } from '../../utils/formatters';
import toast from 'react-hot-toast';

const STATUS_FILTERS = [
  '',
  'Applied',
  'Under Review',
  'Shortlisted',
  'Interview Scheduled',
  'Hired',
  'Rejected',
];

export function CandidateApplicationsPage() {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [applications, setApplications] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await api.get('/applications/my', {
          params: { status, page, limit: 10 },
        });
        if (!active) return;
        setApplications(res.data?.data?.applications || []);
        setPagination(res.data?.data?.pagination || { page: 1, totalPages: 1 });
      } catch (err) {
        toast.error(getApiErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [status, page]);

  return (
    <DashboardLayout
      title="My Applications"
      subtitle="Track live application progress, status history, and interview schedules."
    >
      <div className="mb-5 flex flex-wrap gap-2">
        {STATUS_FILTERS.map((s) => (
          <button
            key={s || 'All'}
            type="button"
            onClick={() => {
              setPage(1);
              setStatus(s);
            }}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
              status === s
                ? 'bg-[#142D5E] text-white'
                : 'border border-slate-200 bg-white text-[#64748B] hover:text-[#142D5E]'
            }`}
          >
            {s || 'All Applications'}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="card h-24 animate-pulse bg-slate-100" />
          ))}
        </div>
      ) : applications.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No applications found"
          description="Apply to jobs and internships to track your progress here."
          action={
            <Link to="/jobs" className="btn-primary">
              Browse Opportunities
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {applications.map((app) => {
            const job = app.jobId || {};
            const company = job.companyId || {};
            return (
              <div
                key={app._id}
                className="card flex flex-wrap items-center justify-between gap-4 p-5"
              >
                <div className="flex items-start gap-4">
                  <CompanyLogo company={company} size="md" />
                  <div>
                    <Link
                      to={`/candidate/applications/${app._id}`}
                      className="font-display text-base font-bold text-[#142D5E] hover:text-[#2563EB]"
                    >
                      {job.title || 'Opportunity'}
                    </Link>
                    <p className="text-sm text-[#64748B]">
                      {company.companyName} • {job.jobType} • {job.location}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-[#64748B]">
                      <span>Applied on {formatDate(app.appliedAt)}</span>
                      {app.interviewDetails?.date && (
                        <span className="inline-flex items-center gap-1 font-semibold text-purple-700">
                          <Calendar className="h-3.5 w-3.5" />
                          Interview: {app.interviewDetails.date} at {app.interviewDetails.time}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <StatusBadge status={app.status} />
                  <Link
                    to={`/candidate/applications/${app._id}`}
                    className="btn-secondary py-2 text-xs"
                  >
                    Track Details <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}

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

export default CandidateApplicationsPage;
