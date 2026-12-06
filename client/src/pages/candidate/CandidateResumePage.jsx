import { useEffect, useState } from 'react';
import { FileText, Upload, ExternalLink, ShieldCheck, CheckCircle2 } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import api, { getApiErrorMessage, getMyResumeUrl } from '../../services/api';
import { formatDate } from '../../utils/formatters';
import toast from 'react-hot-toast';

export function CandidateResumePage() {
  const [profile, setProfile] = useState(null);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadProfile = async () => {
    try {
      const res = await api.get('/candidates/profile');
      setProfile(res.data?.data?.profile || null);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    if (selected.type !== 'application/pdf' && !selected.name.toLowerCase().endsWith('.pdf')) {
      toast.error('Only PDF files (.pdf) are allowed.');
      e.target.value = '';
      return;
    }
    if (selected.size > 5 * 1024 * 1024) {
      toast.error('Resume file size must be under 5 MB.');
      e.target.value = '';
      return;
    }
    setFile(selected);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error('Please choose a PDF file first.');
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('resume', file);
      await api.post('/candidates/resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('PDF Resume uploaded successfully!');
      setFile(null);
      await loadProfile();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  return (
    <DashboardLayout
      title="Resume Management"
      subtitle="Upload or replace your PDF resume securely. Only authorized recruiters can view it."
    >
      <div className="grid gap-6 max-w-4xl lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="font-display text-lg font-bold text-[#142D5E]">Current Resume</h2>
          {loading ? (
            <div className="mt-4 h-28 animate-pulse rounded-xl bg-slate-100" />
          ) : profile?.resumePath ? (
            <div className="mt-4 space-y-4">
              <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#16A34A]" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#142D5E]">
                    {profile.resumeOriginalName || 'resume.pdf'}
                  </p>
                  <p className="mt-0.5 text-xs text-[#64748B]">
                    Last updated: {formatDate(profile.resumeUpdatedAt)}
                  </p>
                </div>
              </div>

              <a
                href={getMyResumeUrl()}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary w-full"
              >
                <ExternalLink className="h-4 w-4 text-[#2563EB]" /> Preview / Download PDF
              </a>
            </div>
          ) : (
            <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
              <FileText className="mx-auto h-9 w-9 text-slate-400" />
              <p className="mt-2 text-sm font-semibold text-[#142D5E]">No resume uploaded yet</p>
              <p className="mt-1 text-xs text-[#64748B]">
                Upload a PDF resume so you can apply to jobs and internships.
              </p>
            </div>
          )}

          <div className="mt-5 flex items-start gap-2 rounded-xl bg-[#EFF6FF]/70 p-3.5 text-xs text-[#142D5E]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
            <span>
              Resumes are stored in private server storage and streamed only after verifying your
              session or recruiter application ownership.
            </span>
          </div>
        </div>

        <div className="card p-6">
          <h2 className="font-display text-lg font-bold text-[#142D5E]">
            {profile?.resumePath ? 'Replace Resume (PDF)' : 'Upload Resume (PDF)'}
          </h2>
          <p className="mt-1 text-xs text-[#64748B]">
            Accepted format: PDF only (.pdf) • Maximum size: 5 MB
          </p>

          <form onSubmit={handleUpload} className="mt-5 space-y-4">
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-[#F5F7FB] px-4 py-8 text-center transition-colors hover:border-[#2563EB]">
              <Upload className="h-8 w-8 text-[#2563EB]" />
              <span className="mt-2 text-sm font-semibold text-[#142D5E]">
                {file ? file.name : 'Click to choose a PDF file'}
              </span>
              <span className="mt-1 text-xs text-[#64748B]">
                {file ? `${(file.size / 1024).toFixed(1)} KB` : 'PDF up to 5 MB'}
              </span>
              <input
                type="file"
                accept="application/pdf,.pdf"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            <button type="submit" disabled={uploading || !file} className="btn-primary w-full">
              {uploading ? 'Uploading PDF...' : 'Upload & Save Resume'}
            </button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default CandidateResumePage;
