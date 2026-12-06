import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import api, { getApiErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export function RecruiterJobFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { company } = useAuth();

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    title: '',
    category: 'Software Development',
    description: '',
    responsibilitiesText: '',
    requirementsText: '',
    educationRequirement: 'B.Tech / B.E / MCA / Any Graduate',
    skillsText: '',
    location: '',
    salaryMin: '',
    salaryMax: '',
    salaryPeriod: 'month',
    salaryDisplayText: '',
    jobType: 'Internship',
    workMode: 'Hybrid',
    experienceLevel: 'No Experience Required',
    fresherFriendly: true,
    deadline: '',
    status: company?.verificationStatus === 'Verified' ? 'Published' : 'Draft',
  });

  useEffect(() => {
    if (!isEdit) return;
    let active = true;
    async function loadJob() {
      try {
        const res = await api.get(`/jobs/${id}`);
        const job = res.data?.data?.job;
        if (active && job) {
          setForm({
            title: job.title || '',
            category: job.category || 'Software Development',
            description: job.description || '',
            responsibilitiesText: (job.responsibilities || []).join('\n'),
            requirementsText: (job.requirements || []).join('\n'),
            educationRequirement: job.educationRequirement || '',
            skillsText: (job.skills || []).join(', '),
            location: job.location || '',
            salaryMin: job.salaryOrStipend?.min || '',
            salaryMax: job.salaryOrStipend?.max || '',
            salaryPeriod: job.salaryOrStipend?.period || 'year',
            salaryDisplayText: job.salaryOrStipend?.displayText || '',
            jobType: job.jobType || 'Internship',
            workMode: job.workMode || 'Hybrid',
            experienceLevel: job.experienceLevel || 'Fresher',
            fresherFriendly: Boolean(job.fresherFriendly),
            deadline: job.deadline ? new Date(job.deadline).toISOString().split('T')[0] : '',
            status: job.status || 'Draft',
          });
        }
      } catch (err) {
        toast.error(getApiErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    }
    loadJob();
    return () => {
      active = false;
    };
  }, [id, isEdit]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        category: form.category,
        description: form.description,
        responsibilities: form.responsibilitiesText
          .split(/\r?\n/)
          .map((s) => s.trim())
          .filter(Boolean),
        requirements: form.requirementsText
          .split(/\r?\n/)
          .map((s) => s.trim())
          .filter(Boolean),
        educationRequirement: form.educationRequirement,
        skills: form.skillsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        location: form.location,
        salaryOrStipend: {
          min: Number(form.salaryMin) || 0,
          max: Number(form.salaryMax) || 0,
          currency: 'INR',
          period: form.salaryPeriod,
          displayText: form.salaryDisplayText,
        },
        jobType: form.jobType,
        workMode: form.workMode,
        experienceLevel: form.experienceLevel,
        fresherFriendly: form.fresherFriendly,
        deadline: form.deadline,
        status: form.status,
      };

      if (isEdit) {
        await api.put(`/jobs/${id}`, payload);
        toast.success('Opportunity updated!');
      } else {
        await api.post('/jobs', payload);
        toast.success(
          payload.status === 'Published' ? 'Opportunity published!' : 'Saved as draft!'
        );
      }
      navigate('/recruiter/jobs');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout title={isEdit ? 'Edit Listing' : 'Create Listing'}>
        <div className="card h-64 animate-pulse bg-slate-100" />
      </DashboardLayout>
    );
  }

  const isCompanyVerified = company?.verificationStatus === 'Verified';

  return (
    <DashboardLayout
      title={isEdit ? 'Edit Job / Internship' : 'Post New Job or Internship'}
      subtitle="Define clear skills, compensation, and fresher-friendly options."
    >
      <div className="mb-4">
        <Link to="/recruiter/jobs" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] hover:text-[#142D5E]">
          <ArrowLeft className="h-4 w-4" /> Back to Manage Jobs
        </Link>
      </div>

      {!company && (
        <div className="mb-5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          You must create your{' '}
          <Link to="/recruiter/company" className="font-bold underline">
            Company Profile
          </Link>{' '}
          before creating listings.
        </div>
      )}

      <form onSubmit={handleSubmit} className="card max-w-4xl space-y-5 p-6 sm:p-8">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text">Role Title *</label>
            <input
              type="text"
              required
              minLength={3}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Frontend React Intern"
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Category *</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="input-field"
            >
              <option>Software Development</option>
              <option>Backend Engineering</option>
              <option>Data & Analytics</option>
              <option>Design & Creative</option>
              <option>Cloud & DevOps</option>
              <option>Cyber Security</option>
              <option>Quality Assurance</option>
              <option>Product Management</option>
              <option>Mobile Development</option>
            </select>
          </div>
          <div>
            <label className="label-text">Job Type *</label>
            <select
              value={form.jobType}
              onChange={(e) => setForm({ ...form, jobType: e.target.value })}
              className="input-field"
            >
              <option value="Internship">Internship</option>
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
            </select>
          </div>
          <div>
            <label className="label-text">Work Mode *</label>
            <select
              value={form.workMode}
              onChange={(e) => setForm({ ...form, workMode: e.target.value })}
              className="input-field"
            >
              <option value="Remote">Remote</option>
              <option value="Hybrid">Hybrid</option>
              <option value="On-site">On-site</option>
            </select>
          </div>
          <div>
            <label className="label-text">Location *</label>
            <input
              type="text"
              required
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="e.g. Bengaluru, India or Remote"
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Experience Level *</label>
            <select
              value={form.experienceLevel}
              onChange={(e) => setForm({ ...form, experienceLevel: e.target.value })}
              className="input-field"
            >
              <option value="No Experience Required">No Experience Required</option>
              <option value="Fresher">Fresher</option>
              <option value="Entry Level">Entry Level</option>
              <option value="Mid Level">Mid Level</option>
              <option value="Senior">Senior</option>
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          <div>
            <label className="label-text">Min Stipend / Salary (₹)</label>
            <input
              type="number"
              min="0"
              value={form.salaryMin}
              onChange={(e) => setForm({ ...form, salaryMin: e.target.value })}
              placeholder="15000"
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Max Stipend / Salary (₹)</label>
            <input
              type="number"
              min="0"
              value={form.salaryMax}
              onChange={(e) => setForm({ ...form, salaryMax: e.target.value })}
              placeholder="25000"
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Period</label>
            <select
              value={form.salaryPeriod}
              onChange={(e) => setForm({ ...form, salaryPeriod: e.target.value })}
              className="input-field"
            >
              <option value="month">Per Month</option>
              <option value="year">Per Year</option>
            </select>
          </div>
          <div>
            <label className="label-text">Display Text (Optional)</label>
            <input
              type="text"
              value={form.salaryDisplayText}
              onChange={(e) => setForm({ ...form, salaryDisplayText: e.target.value })}
              placeholder="₹18,000 - ₹25,000 / mo"
              className="input-field"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text">Required Skills (comma separated) *</label>
            <input
              type="text"
              required
              value={form.skillsText}
              onChange={(e) => setForm({ ...form, skillsText: e.target.value })}
              placeholder="HTML, CSS, JavaScript, React, Git"
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Education Requirement</label>
            <input
              type="text"
              value={form.educationRequirement}
              onChange={(e) => setForm({ ...form, educationRequirement: e.target.value })}
              className="input-field"
            />
          </div>
        </div>

        <div>
          <label className="label-text">Job Description *</label>
          <textarea
            rows={4}
            required
            minLength={20}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Explain the role, team, and what the candidate will build..."
            className="input-field"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label-text">Responsibilities (one per line)</label>
            <textarea
              rows={3}
              value={form.responsibilitiesText}
              onChange={(e) => setForm({ ...form, responsibilitiesText: e.target.value })}
              placeholder="Build React UI components&#10;Collaborate on REST APIs"
              className="input-field"
            />
          </div>
          <div>
            <label className="label-text">Requirements (one per line)</label>
            <textarea
              rows={3}
              value={form.requirementsText}
              onChange={(e) => setForm({ ...form, requirementsText: e.target.value })}
              placeholder="Strong JavaScript fundamentals&#10;Familiarity with Git"
              className="input-field"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 items-center">
          <div>
            <label className="label-text">Application Deadline *</label>
            <input
              type="date"
              required
              value={form.deadline}
              onChange={(e) => setForm({ ...form, deadline: e.target.value })}
              className="input-field"
            />
          </div>

          <div>
            <label className="label-text">Listing Status</label>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="input-field"
            >
              <option value="Draft">Draft (Private)</option>
              <option value="Published" disabled={!isCompanyVerified}>
                Published {isCompanyVerified ? '' : '(Requires Verified Company)'}
              </option>
              {isEdit && <option value="Closed">Closed</option>}
            </select>
          </div>
        </div>

        <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
          <input
            type="checkbox"
            checked={form.fresherFriendly}
            onChange={(e) => setForm({ ...form, fresherFriendly: e.target.checked })}
            className="h-4 w-4 rounded text-[#16A34A]"
          />
          <span className="text-sm font-semibold text-[#142D5E]">
            Mark as Fresher-Friendly Opportunity (highlights badge for students & freshers)
          </span>
        </label>

        <div className="flex justify-end gap-3 pt-2">
          <Link to="/recruiter/jobs" className="btn-secondary">
            Cancel
          </Link>
          <button type="submit" disabled={saving || !company} className="btn-primary px-6">
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : isEdit ? 'Update Listing' : 'Save Opportunity'}
          </button>
        </div>
      </form>
    </DashboardLayout>
  );
}

export default RecruiterJobFormPage;
