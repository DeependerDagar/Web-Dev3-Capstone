import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, Video, MapPin, FileText, ExternalLink } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import ApplicationTimeline from '../../components/ApplicationTimeline';
import SkillMatchCard from '../../components/SkillMatchCard';
import CompanyLogo from '../../components/CompanyLogo';
import { StatusBadge } from '../../components/Badges';
import api, { getApiErrorMessage, getApplicationResumeUrl } from '../../services/api';
import { formatDate } from '../../utils/formatters';
import toast from 'react-hot-toast';

export function CandidateApplicationDetailPage() {
  const { id } = useParams();
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await api.get(`/applications/${id}`);
        if (active) setApplication(res.data?.data?.application || null);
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
  }, [id]);

  if (loading) {
    return (
      <DashboardLayout title="Application Details">
        <div className="card h-64 animate-pulse bg-slate-100" />
      </DashboardLayout>
    );
  }

  if (!application) {
    return (
      <DashboardLayout title="Application Not Found">
        <Link to="/candidate/applications" className="btn-primary">
          Back to My Applications
        </Link>
      </DashboardLayout>
    );
  }

  const job = application.jobId || {};
  const company = job.companyId || {};

  return (
    <DashboardLayout
      title="Application Tracking Details"
      subtitle={`Submitted on ${formatDate(application.appliedAt)}`}
    >
      <div className="mb-5">
        <Link
          to="/candidate/applications"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] hover:text-[#142D5E]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to My Applications
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="card p-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
              <div className="flex items-start gap-4">
                <CompanyLogo company={company} size="md" />
                <div>
                  <Link
                    to={`/jobs/${job._id}`}
                    className="font-display text-xl font-bold text-[#142D5E] hover:text-[#2563EB]"
                  >
                    {job.title}
                  </Link>
                  <p className="text-sm text-[#64748B]">
                    {company.companyName} • {job.jobType} • {job.workMode}
                  </p>
                </div>
              </div>
              <StatusBadge status={application.status} className="text-sm px-3 py-1" />
            </div>

            <div className="mt-6">
              <h2 className="mb-4 font-display text-base font-bold text-[#142D5E]">
                Application Progress Timeline
              </h2>
              <ApplicationTimeline
                status={application.status}
                statusHistory={application.statusHistory || []}
              />
            </div>
          </div>

          {application.coverLetter && (
            <div className="card p-6">
              <h3 className="font-display text-base font-bold text-[#142D5E]">
                Your Submitted Cover Note
              </h3>
              <p className="mt-2 whitespace-pre-line text-sm text-[#172033]">
                {application.coverLetter}
              </p>
            </div>
          )}
        </div>

        <div className="space-y-6">
          {application.interviewDetails && (
            <div className="card border-purple-200 bg-purple-50/40 p-6">
              <h3 className="flex items-center gap-2 font-display text-base font-bold text-purple-950">
                <Calendar className="h-5 w-5 text-purple-700" /> Scheduled Interview
              </h3>
              <dl className="mt-4 space-y-2.5 text-sm">
                <div>
                  <dt className="text-xs text-[#64748B]">Date & Time</dt>
                  <dd className="font-semibold text-[#172033]">
                    {application.interviewDetails.date} at {application.interviewDetails.time}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#64748B]">Mode</dt>
                  <dd className="inline-flex items-center gap-1 font-semibold text-[#172033]">
                    {application.interviewDetails.mode === 'Online' ? (
                      <Video className="h-4 w-4 text-purple-700" />
                    ) : (
                      <MapPin className="h-4 w-4 text-purple-700" />
                    )}
                    {application.interviewDetails.mode}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#64748B]">
                    {application.interviewDetails.mode === 'Online' ? 'Meeting Link' : 'Location'}
                  </dt>
                  <dd className="break-all font-medium text-[#2563EB]">
                    {application.interviewDetails.meetingLinkOrLocation}
                  </dd>
                </div>
                {application.interviewDetails.instructions && (
                  <div>
                    <dt className="text-xs text-[#64748B]">Instructions</dt>
                    <dd className="text-xs text-[#172033]">
                      {application.interviewDetails.instructions}
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          )}

          {application.skillMatch && <SkillMatchCard skillMatch={application.skillMatch} />}

          <div className="card p-5">
            <h3 className="flex items-center gap-2 font-display text-base font-bold text-[#142D5E]">
              <FileText className="h-4 w-4 text-[#2563EB]" /> Resume Snapshot
            </h3>
            <p className="mt-2 truncate text-xs text-[#64748B]">
              {application.resumeSnapshot?.originalName || 'resume.pdf'}
            </p>
            <a
              href={getApplicationResumeUrl(application._id)}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary mt-3 w-full text-xs"
            >
              <ExternalLink className="h-3.5 w-3.5" /> View Submitted PDF
            </a>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default CandidateApplicationDetailPage;
