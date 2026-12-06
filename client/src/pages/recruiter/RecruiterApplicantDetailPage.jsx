import { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  FileText,
  ExternalLink,
  Calendar,
  CheckCircle2,
  XCircle,
  Github,
  Linkedin,
  Globe,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import SkillMatchCard from '../../components/SkillMatchCard';
import ApplicationTimeline from '../../components/ApplicationTimeline';
import { StatusBadge } from '../../components/Badges';
import api, { getApiErrorMessage, getApplicationResumeUrl } from '../../services/api';
import { formatDate } from '../../utils/formatters';
import toast from 'react-hot-toast';

const STATUS_OPTIONS = [
  'Applied',
  'Under Review',
  'Shortlisted',
  'Interview Scheduled',
  'Hired',
  'Rejected',
];

export function RecruiterApplicantDetailPage() {
  const { id } = useParams();
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);

  const [status, setStatus] = useState('Under Review');
  const [candidateNote, setCandidateNote] = useState('');
  const [recruiterNotes, setRecruiterNotes] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const [interviewForm, setInterviewForm] = useState({
    date: '',
    time: '11:00 AM IST',
    mode: 'Online',
    meetingLinkOrLocation: '',
    instructions: '',
  });
  const [scheduling, setScheduling] = useState(false);

  const loadDetail = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/applications/${id}`);
      const app = res.data?.data?.application;
      setApplication(app || null);
      if (app) {
        setStatus(app.status);
        setRecruiterNotes(app.recruiterNotes || '');
        if (app.interviewDetails) {
          setInterviewForm({
            date: app.interviewDetails.date || '',
            time: app.interviewDetails.time || '11:00 AM IST',
            mode: app.interviewDetails.mode || 'Online',
            meetingLinkOrLocation: app.interviewDetails.meetingLinkOrLocation || '',
            instructions: app.interviewDetails.instructions || '',
          });
        }
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  const handleStatusSave = async (e, quickStatus = null) => {
    if (e) e.preventDefault();
    const targetStatus = quickStatus || status;
    setUpdatingStatus(true);
    try {
      await api.patch(`/applications/${id}/status`, {
        status: targetStatus,
        candidateNote,
        recruiterNotes,
      });
      toast.success(`Application updated to ${targetStatus}`);
      setCandidateNote('');
      await loadDetail();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleScheduleInterview = async (e) => {
    e.preventDefault();
    setScheduling(true);
    try {
      await api.patch(`/applications/${id}/interview`, interviewForm);
      toast.success('Interview scheduled and candidate notified!');
      await loadDetail();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setScheduling(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Applicant Details">
        <div className="card h-64 animate-pulse bg-slate-100" />
      </DashboardLayout>
    );
  }

  if (!application) {
    return (
      <DashboardLayout title="Application Not Found">
        <Link to="/recruiter/applicants" className="btn-primary">
          Back to Applicants
        </Link>
      </DashboardLayout>
    );
  }

  const candidate = application.candidateId || {};
  const profile = application.candidateProfile || {};
  const job = application.jobId || {};

  return (
    <DashboardLayout
      title={`Applicant: ${candidate.name}`}
      subtitle={`Applied for ${job.title} on ${formatDate(application.appliedAt)}`}
    >
      <div className="mb-5">
        <Link
          to="/recruiter/applicants"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] hover:text-[#142D5E]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Applicants
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Candidate Profile + Resume + Timeline */}
        <div className="space-y-6 lg:col-span-2">
          <div className="card p-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="font-display text-xl font-bold text-[#142D5E]">
                    {candidate.name}
                  </h2>
                  <StatusBadge status={application.status} />
                </div>
                <p className="mt-1 text-sm font-medium text-[#2563EB]">
                  {profile.headline || candidate.email}
                </p>
                <p className="mt-0.5 text-xs text-[#64748B]">
                  {candidate.email}
                  {profile.personalDetails?.city ? ` • ${profile.personalDetails.city}` : ''}
                  {profile.personalDetails?.phone ? ` • ${profile.personalDetails.phone}` : ''}
                </p>
              </div>

              <a
                href={getApplicationResumeUrl(application._id)}
                target="_blank"
                rel="noreferrer"
                className="btn-navy text-xs"
              >
                <FileText className="h-4 w-4" /> Open Resume PDF <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            {application.coverLetter && (
              <div className="mt-5 rounded-xl bg-slate-50 p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                  Candidate Cover Note
                </h3>
                <p className="mt-1.5 whitespace-pre-line text-sm text-[#172033]">
                  {application.coverLetter}
                </p>
              </div>
            )}

            <div className="mt-5 flex flex-wrap gap-2">
              {profile.portfolioUrl && (
                <a href={profile.portfolioUrl} target="_blank" rel="noreferrer" className="btn-secondary py-1.5 text-xs">
                  <Globe className="h-3.5 w-3.5" /> Portfolio
                </a>
              )}
              {profile.githubUrl && (
                <a href={profile.githubUrl} target="_blank" rel="noreferrer" className="btn-secondary py-1.5 text-xs">
                  <Github className="h-3.5 w-3.5" /> GitHub
                </a>
              )}
              {profile.linkedinUrl && (
                <a href={profile.linkedinUrl} target="_blank" rel="noreferrer" className="btn-secondary py-1.5 text-xs">
                  <Linkedin className="h-3.5 w-3.5" /> LinkedIn
                </a>
              )}
            </div>

            {profile.skills?.length > 0 && (
              <div className="mt-5">
                <h3 className="text-sm font-bold text-[#142D5E]">Candidate Skills</h3>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {profile.skills.map((s) => (
                    <span
                      key={s}
                      className="rounded-lg bg-[#EFF6FF] px-2.5 py-1 text-xs font-semibold text-[#142D5E]"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {profile.education?.length > 0 && (
              <div className="mt-5">
                <h3 className="text-sm font-bold text-[#142D5E]">Education</h3>
                <div className="mt-2 space-y-2">
                  {profile.education.map((ed, idx) => (
                    <div key={idx} className="rounded-xl border border-slate-100 p-3 text-sm">
                      <p className="font-semibold text-[#142D5E]">
                        {ed.degree} {ed.fieldOfStudy ? `in ${ed.fieldOfStudy}` : ''}
                      </p>
                      <p className="text-xs text-[#64748B]">
                        {ed.institution} {ed.grade ? `• ${ed.grade}` : ''}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {application.skillMatch && <SkillMatchCard skillMatch={application.skillMatch} />}

          <div className="card p-6">
            <h3 className="mb-4 font-display text-base font-bold text-[#142D5E]">
              Application Timeline
            </h3>
            <ApplicationTimeline
              status={application.status}
              statusHistory={application.statusHistory || []}
            />
          </div>
        </div>

        {/* Right Column: Recruiter Actions & Interview Scheduling */}
        <div className="space-y-6">
          <div className="card p-6">
            <h3 className="font-display text-base font-bold text-[#142D5E]">
              Quick Decision & Notes
            </h3>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleStatusSave(null, 'Shortlisted')}
                disabled={updatingStatus}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-[#16A34A] ring-1 ring-emerald-200 hover:bg-emerald-100"
              >
                <CheckCircle2 className="h-4 w-4" /> Shortlist
              </button>
              <button
                type="button"
                onClick={() => handleStatusSave(null, 'Rejected')}
                disabled={updatingStatus}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 ring-1 ring-rose-200 hover:bg-rose-100"
              >
                <XCircle className="h-4 w-4" /> Reject
              </button>
            </div>

            <form onSubmit={handleStatusSave} className="mt-4 space-y-3 border-t border-slate-100 pt-4">
              <div>
                <label className="label-text">Application Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="input-field"
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label-text">Candidate-Facing Note (Visible in Timeline)</label>
                <input
                  type="text"
                  value={candidateNote}
                  onChange={(e) => setCandidateNote(e.target.value)}
                  placeholder="Optional update message for candidate"
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Private Recruiter Notes (Internal Only)</label>
                <textarea
                  rows={3}
                  value={recruiterNotes}
                  onChange={(e) => setRecruiterNotes(e.target.value)}
                  placeholder="Internal evaluation notes (never shown to candidate)"
                  className="input-field"
                />
              </div>
              <button type="submit" disabled={updatingStatus} className="btn-primary w-full">
                {updatingStatus ? 'Saving...' : 'Update Status & Notes'}
              </button>
            </form>
          </div>

          <div className="card p-6">
            <h3 className="flex items-center gap-2 font-display text-base font-bold text-[#142D5E]">
              <Calendar className="h-5 w-5 text-[#2563EB]" /> Schedule Interview
            </h3>
            <form onSubmit={handleScheduleInterview} className="mt-4 space-y-3">
              <div>
                <label className="label-text">Interview Date *</label>
                <input
                  type="date"
                  required
                  value={interviewForm.date}
                  onChange={(e) => setInterviewForm({ ...interviewForm, date: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Interview Time *</label>
                <input
                  type="text"
                  required
                  value={interviewForm.time}
                  onChange={(e) => setInterviewForm({ ...interviewForm, time: e.target.value })}
                  placeholder="e.g. 11:00 AM IST"
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Interview Mode *</label>
                <select
                  value={interviewForm.mode}
                  onChange={(e) => setInterviewForm({ ...interviewForm, mode: e.target.value })}
                  className="input-field"
                >
                  <option value="Online">Online (Video Call)</option>
                  <option value="Offline">Offline (In-Person)</option>
                </select>
              </div>
              <div>
                <label className="label-text">
                  {interviewForm.mode === 'Online' ? 'Meeting Link *' : 'Office Address *'}
                </label>
                <input
                  type="text"
                  required
                  value={interviewForm.meetingLinkOrLocation}
                  onChange={(e) =>
                    setInterviewForm({ ...interviewForm, meetingLinkOrLocation: e.target.value })
                  }
                  placeholder={
                    interviewForm.mode === 'Online'
                      ? 'https://meet.example.com/interview-room'
                      : 'Bengaluru Tech Park, Floor 3'
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Instructions (Optional)</label>
                <textarea
                  rows={2}
                  value={interviewForm.instructions}
                  onChange={(e) =>
                    setInterviewForm({ ...interviewForm, instructions: e.target.value })
                  }
                  placeholder="Any preparation instructions..."
                  className="input-field"
                />
              </div>
              <button type="submit" disabled={scheduling} className="btn-navy w-full">
                {scheduling ? 'Scheduling...' : 'Save & Notify Candidate'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default RecruiterApplicantDetailPage;
