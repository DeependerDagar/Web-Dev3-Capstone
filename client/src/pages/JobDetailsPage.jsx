import { useEffect, useState, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Briefcase,
  IndianRupee,
  Calendar,
  GraduationCap,
  Bookmark,
  Flag,
  CheckCircle2,
  ArrowLeft,
  ExternalLink,
  Send,
  AlertCircle,
} from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import CompanyLogo from '../components/CompanyLogo';
import { FresherBadge, VerifiedBadge, StatusBadge } from '../components/Badges';
import SkillMatchCard from '../components/SkillMatchCard';
import api, { getApiErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatDate, formatSalary } from '../utils/formatters';
import toast from 'react-hot-toast';

const REPORT_REASONS = [
  'Misleading Job Details',
  'Fake Company or Scam',
  'Requests Money / Fee',
  'Spam or Duplicate',
  'Inappropriate Content',
  'Other',
];

export function JobDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);

  const [applyOpen, setApplyOpen] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [submittingApp, setSubmittingApp] = useState(false);

  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState(REPORT_REASONS[0]);
  const [reportDesc, setReportDesc] = useState('');
  const [submittingReport, setSubmittingReport] = useState(false);

  const [saving, setSaving] = useState(false);

  const loadJob = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/jobs/${id}`);
      setJob(res.data?.data?.job || null);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Opportunity not found'));
      setJob(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadJob();
  }, [loadJob]);

  const handleToggleSave = async () => {
    if (!user) {
      toast.error('Please log in as a candidate to save jobs.');
      navigate('/login');
      return;
    }
    setSaving(true);
    try {
      if (job.isSaved) {
        await api.delete(`/saved-jobs/${job._id}`);
        setJob((prev) => ({ ...prev, isSaved: false }));
        toast.success('Removed from saved jobs');
      } else {
        await api.post('/saved-jobs', { jobId: job._id });
        setJob((prev) => ({ ...prev, isSaved: true }));
        toast.success('Job saved to your bookmarks');
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    setSubmittingApp(true);
    try {
      const res = await api.post('/applications', {
        jobId: job._id,
        coverLetter,
      });
      toast.success('Application submitted successfully!');
      setApplyOpen(false);
      setJob((prev) => ({
        ...prev,
        hasApplied: true,
        myApplication: res.data?.data?.application,
      }));
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSubmittingApp(false);
    }
  };

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    setSubmittingReport(true);
    try {
      await api.post('/reports', {
        jobId: job._id,
        reason: reportReason,
        description: reportDesc,
      });
      toast.success('Listing reported. Administrators will review it.');
      setReportOpen(false);
      setReportDesc('');
      setJob((prev) => ({ ...prev, hasReported: true }));
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSubmittingReport(false);
    }
  };

  if (loading) {
    return (
      <PublicLayout>
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
          <div className="card animate-pulse space-y-4 p-8">
            <div className="h-7 w-2/3 rounded bg-slate-200" />
            <div className="h-4 w-1/3 rounded bg-slate-200" />
            <div className="h-32 w-full rounded bg-slate-200" />
          </div>
        </div>
      </PublicLayout>
    );
  }

  if (!job) {
    return (
      <PublicLayout>
        <div className="mx-auto max-w-3xl px-4 py-16 text-center">
          <h1 className="font-display text-2xl font-bold text-[#142D5E]">Listing Not Found</h1>
          <p className="mt-2 text-sm text-[#64748B]">
            This opportunity may have been closed or removed.
          </p>
          <Link to="/jobs" className="btn-primary mt-6">
            Browse Other Opportunities
          </Link>
        </div>
      </PublicLayout>
    );
  }

  const company = job.companyId || {};
  const isExpired = new Date(job.deadline) < new Date(new Date().setHours(0, 0, 0, 0));
  const canApply = job.status === 'Published' && !isExpired;

  return (
    <PublicLayout>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          to="/jobs"
          className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] hover:text-[#142D5E]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Jobs
        </Link>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left main content */}
          <div className="space-y-6 lg:col-span-2">
            <div className="card p-6 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <CompanyLogo company={company} size="lg" />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h1 className="font-display text-2xl font-bold text-[#142D5E]">
                        {job.title}
                      </h1>
                      {job.fresherFriendly && <FresherBadge />}
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm">
                      <Link
                        to={`/companies/${company._id}`}
                        className="font-semibold text-[#2563EB] hover:underline"
                      >
                        {company.companyName}
                      </Link>
                      <VerifiedBadge status={company.verificationStatus} />
                      <StatusBadge status={job.status} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 grid gap-3 rounded-2xl bg-[#F5F7FB] p-4 sm:grid-cols-2 md:grid-cols-4">
                <div>
                  <span className="text-xs text-[#64748B]">Type & Mode</span>
                  <p className="mt-0.5 flex items-center gap-1 text-sm font-semibold text-[#172033]">
                    <Briefcase className="h-4 w-4 text-[#2563EB]" />
                    {job.jobType} • {job.workMode}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-[#64748B]">Location</span>
                  <p className="mt-0.5 flex items-center gap-1 text-sm font-semibold text-[#172033]">
                    <MapPin className="h-4 w-4 text-[#2563EB]" />
                    {job.location}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-[#64748B]">Compensation</span>
                  <p className="mt-0.5 flex items-center gap-1 text-sm font-semibold text-[#172033]">
                    <IndianRupee className="h-4 w-4 text-[#16A34A]" />
                    {formatSalary(job.salaryOrStipend)}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-[#64748B]">Deadline</span>
                  <p className="mt-0.5 flex items-center gap-1 text-sm font-semibold text-[#172033]">
                    <Calendar className="h-4 w-4 text-[#2563EB]" />
                    {formatDate(job.deadline)}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-6 flex flex-wrap items-center gap-3 border-b border-slate-100 pb-6">
                {!user ? (
                  <Link to="/login" className="btn-primary px-6">
                    Log In to Apply
                  </Link>
                ) : user.role === 'Candidate' ? (
                  job.hasApplied ? (
                    <Link
                      to={`/candidate/applications/${job.myApplication?._id}`}
                      className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-5 py-2.5 text-sm font-semibold text-[#16A34A] ring-1 ring-emerald-200"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Applied ({job.myApplication?.status}) — Track Application
                    </Link>
                  ) : canApply ? (
                    <button
                      type="button"
                      onClick={() => setApplyOpen(true)}
                      className="btn-primary px-6"
                    >
                      <Send className="h-4 w-4" /> Apply Now
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-2 rounded-xl bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700">
                      <AlertCircle className="h-4 w-4" />
                      {isExpired ? 'Deadline Expired' : 'Applications Closed'}
                    </span>
                  )
                ) : null}

                {user?.role === 'Candidate' && (
                  <button
                    type="button"
                    onClick={handleToggleSave}
                    disabled={saving}
                    className="btn-secondary"
                  >
                    <Bookmark className={`h-4 w-4 ${job.isSaved ? 'fill-[#2563EB] text-[#2563EB]' : ''}`} />
                    {job.isSaved ? 'Saved' : 'Save Job'}
                  </button>
                )}

                {user && ['Candidate', 'Recruiter'].includes(user.role) && (
                  <button
                    type="button"
                    onClick={() => setReportOpen(true)}
                    disabled={job.hasReported}
                    className="btn-secondary text-rose-600 hover:bg-rose-50"
                  >
                    <Flag className="h-4 w-4" />
                    {job.hasReported ? 'Reported' : 'Report Job'}
                  </button>
                )}
              </div>

              {/* Description */}
              <div className="mt-6 space-y-6">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#142D5E]">About the Role</h2>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#172033]">
                    {job.description}
                  </p>
                </div>

                {job.responsibilities?.length > 0 && (
                  <div>
                    <h3 className="font-display text-base font-bold text-[#142D5E]">
                      Key Responsibilities
                    </h3>
                    <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-[#172033]">
                      {job.responsibilities.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {job.requirements?.length > 0 && (
                  <div>
                    <h3 className="font-display text-base font-bold text-[#142D5E]">
                      Eligibility & Requirements
                    </h3>
                    <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-[#172033]">
                      {job.requirements.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="grid gap-4 rounded-2xl border border-slate-200/80 p-4 sm:grid-cols-2">
                  <div>
                    <span className="text-xs font-semibold uppercase text-[#64748B]">
                      Education Requirement
                    </span>
                    <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-[#172033]">
                      <GraduationCap className="h-4 w-4 text-[#2563EB]" />
                      {job.educationRequirement || 'Any Graduate'}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs font-semibold uppercase text-[#64748B]">
                      Experience Level
                    </span>
                    <p className="mt-1 text-sm font-medium text-[#172033]">
                      {job.experienceLevel}
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="font-display text-base font-bold text-[#142D5E]">
                    Required Skills
                  </h3>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {job.skills?.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-xl bg-[#EFF6FF] px-3 py-1.5 text-xs font-semibold text-[#142D5E]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right sidebar */}
          <div className="space-y-6">
            {user?.role === 'Candidate' && job.skillMatch && (
              <SkillMatchCard skillMatch={job.skillMatch} />
            )}

            <div className="card p-6">
              <div className="flex items-center gap-3">
                <CompanyLogo company={company} size="md" />
                <div>
                  <h3 className="font-display text-base font-bold text-[#142D5E]">
                    {company.companyName}
                  </h3>
                  <VerifiedBadge status={company.verificationStatus} />
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#64748B]">
                {company.description}
              </p>
              <dl className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs">
                <div className="flex justify-between">
                  <dt className="text-[#64748B]">Industry</dt>
                  <dd className="font-semibold text-[#172033]">{company.industry}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#64748B]">Company Size</dt>
                  <dd className="font-semibold text-[#172033]">{company.companySize} employees</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#64748B]">Headquarters</dt>
                  <dd className="font-semibold text-[#172033]">{company.location}</dd>
                </div>
              </dl>

              <div className="mt-5 flex flex-col gap-2">
                <Link to={`/companies/${company._id}`} className="btn-secondary w-full text-xs">
                  View Company Profile
                </Link>
                {company.website && (
                  <a
                    href={company.website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline"
                  >
                    Visit Website <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      {applyOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#142D5E]/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-elevated">
            <h3 className="font-display text-lg font-bold text-[#142D5E]">
              Apply for {job.title}
            </h3>
            <p className="mt-1 text-xs text-[#64748B]">
              {company.companyName} • Your latest uploaded PDF resume will be attached automatically.
            </p>

            {!job.hasResume ? (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                <p className="font-semibold">Resume required before applying</p>
                <p className="mt-1 text-xs">
                  Please upload your PDF resume in Resume Management first.
                </p>
                <Link to="/candidate/resume" className="btn-primary mt-3 text-xs">
                  Upload PDF Resume
                </Link>
              </div>
            ) : (
              <form onSubmit={handleApplySubmit} className="mt-4 space-y-4">
                <div className="rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
                  ✓ PDF Resume is ready and will be snapshotted with this application.
                </div>
                <div>
                  <label className="label-text">Cover Note / Why You Fit (Optional)</label>
                  <textarea
                    rows={4}
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                    placeholder="Briefly highlight relevant projects, skills, or availability..."
                    className="input-field"
                  />
                </div>
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setApplyOpen(false)}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button type="submit" disabled={submittingApp} className="btn-primary">
                    {submittingApp ? 'Submitting...' : 'Submit Application'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Report Modal */}
      {reportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#142D5E]/40 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-elevated">
            <h3 className="font-display text-lg font-bold text-[#142D5E]">Report Job Listing</h3>
            <p className="mt-1 text-xs text-[#64748B]">
              Help keep CareerBridge safe for students and freshers.
            </p>

            <form onSubmit={handleReportSubmit} className="mt-4 space-y-4">
              <div>
                <label className="label-text">Reason</label>
                <select
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="input-field"
                >
                  {REPORT_REASONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label-text">Details (minimum 10 characters)</label>
                <textarea
                  rows={3}
                  required
                  minLength={10}
                  value={reportDesc}
                  onChange={(e) => setReportDesc(e.target.value)}
                  placeholder="Describe why this listing seems suspicious or misleading..."
                  className="input-field"
                />
              </div>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setReportOpen(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={submittingReport} className="btn-danger">
                  {submittingReport ? 'Submitting...' : 'Submit Report'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </PublicLayout>
  );
}

export default JobDetailsPage;
