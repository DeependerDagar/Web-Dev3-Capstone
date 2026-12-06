import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Users, ArrowRight, FileText } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { StatusBadge } from '../../components/Badges';
import { EmptyState, Pagination } from '../../components/CommonUI';
import api, { getApiErrorMessage, getApplicationResumeUrl } from '../../services/api';
import { formatDate } from '../../utils/formatters';
import toast from 'react-hot-toast';

export function RecruiterApplicantsPage() {
  const [searchParams] = useSearchParams();
  const [jobId, setJobId] = useState(searchParams.get('jobId') || '');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await api.get('/applications/recruiter', {
          params: { jobId, status, page, limit: 12 },
        });
        if (!active) return;
        setApplications(res.data?.data?.applications || []);
        setJobs(res.data?.data?.jobs || []);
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
  }, [jobId, status, page]);

  return (
    <DashboardLayout
      title="Applicant Management"
      subtitle="Review candidate profiles, check skill compatibility, shortlist, and schedule interviews."
    >
      <div className="mb-5 grid gap-3 sm:grid-cols-3 max-w-3xl">
        <select
          value={jobId}
          onChange={(e) => {
            setPage(1);
            setJobId(e.target.value);
          }}
          className="input-field"
        >
          <option value="">All My Job Listings</option>
          {jobs.map((j) => (
            <option key={j._id} value={j._id}>
              {j.title}
            </option>
          ))}
        </select>

        <select
          value={status}
          onChange={(e) => {
            setPage(1);
            setStatus(e.target.value);
          }}
          className="input-field"
        >
          <option value="">All Statuses</option>
          <option value="Applied">Applied</option>
          <option value="Under Review">Under Review</option>
          <option value="Shortlisted">Shortlisted</option>
          <option value="Interview Scheduled">Interview Scheduled</option>
          <option value="Hired">Hired</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="card h-24 animate-pulse bg-slate-100" />
          ))}
        </div>
      ) : applications.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No applicants found"
          description="No candidate applications match the selected job or status filter."
        />
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <div
              key={app._id}
              className="card flex flex-wrap items-center justify-between gap-4 p-5"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="font-display text-base font-bold text-[#142D5E]">
                    {app.candidateId?.name}
                  </h2>
                  <StatusBadge status={app.status} />
                  {app.skillMatch?.available && (
                    <span className="rounded-lg bg-[#EFF6FF] px-2.5 py-0.5 text-xs font-bold text-[#2563EB]">
                      {app.skillMatch.percentage}% Skill Match
                    </span>
                  )}
                </div>
                <p className="text-xs font-medium text-[#64748B]">
                  Applied for <strong className="text-[#172033]">{app.jobId?.title}</strong> •{' '}
                  {formatDate(app.appliedAt)}
                </p>
                {app.candidateProfile?.skills?.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {app.candidateProfile.skills.slice(0, 5).map((s) => (
                      <span
                        key={s}
                        className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-[#172033]"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={getApplicationResumeUrl(app._id)}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary py-2 text-xs"
                >
                  <FileText className="h-3.5 w-3.5 text-[#2563EB]" /> Resume PDF
                </a>
                <Link
                  to={`/recruiter/applicants/${app._id}`}
                  className="btn-primary py-2 text-xs"
                >
                  Review & Action <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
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

export default RecruiterApplicantsPage;
