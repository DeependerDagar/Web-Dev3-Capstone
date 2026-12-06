import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Plus, Trash2, Save, ArrowLeft } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import api, { getApiErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export function CandidateEditProfilePage() {
  const { refreshMe } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState('');
  const [headline, setHeadline] = useState('');
  const [personalDetails, setPersonalDetails] = useState({
    phone: '',
    city: '',
    state: '',
    bio: '',
    graduationYear: '',
  });
  const [skillsText, setSkillsText] = useState('');
  const [education, setEducation] = useState([]);
  const [experience, setExperience] = useState([]);
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await api.get('/candidates/profile');
        if (!active) return;
        const { user, profile } = res.data?.data || {};
        setName(user?.name || '');
        setHeadline(profile?.headline || '');
        setPersonalDetails({
          phone: profile?.personalDetails?.phone || '',
          city: profile?.personalDetails?.city || '',
          state: profile?.personalDetails?.state || '',
          bio: profile?.personalDetails?.bio || '',
          graduationYear: profile?.personalDetails?.graduationYear || '',
        });
        setSkillsText((profile?.skills || []).join(', '));
        setEducation(profile?.education || []);
        setExperience(profile?.experience || []);
        setPortfolioUrl(profile?.portfolioUrl || '');
        setGithubUrl(profile?.githubUrl || '');
        setLinkedinUrl(profile?.linkedinUrl || '');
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
  }, []);

  const addEducation = () => {
    setEducation((prev) => [
      ...prev,
      { institution: '', degree: '', fieldOfStudy: '', startYear: 2024, endYear: 2028, grade: '', current: true },
    ]);
  };

  const updateEducation = (idx, key, val) => {
    setEducation((prev) => prev.map((item, i) => (i === idx ? { ...item, [key]: val } : item)));
  };

  const removeEducation = (idx) => {
    setEducation((prev) => prev.filter((_, i) => i !== idx));
  };

  const addExperience = () => {
    setExperience((prev) => [
      ...prev,
      { company: '', role: '', startDate: '', endDate: '', current: false, description: '' },
    ]);
  };

  const updateExperience = (idx, key, val) => {
    setExperience((prev) => prev.map((item, i) => (i === idx ? { ...item, [key]: val } : item)));
  };

  const removeExperience = (idx) => {
    setExperience((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const skills = skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const cleanEducation = education.filter((ed) => ed.institution?.trim() && ed.degree?.trim());
      const cleanExperience = experience.filter((ex) => ex.company?.trim() && ex.role?.trim());

      await api.put('/candidates/profile', {
        name,
        headline,
        personalDetails,
        skills,
        education: cleanEducation,
        experience: cleanExperience,
        portfolioUrl,
        githubUrl,
        linkedinUrl,
      });
      await refreshMe();
      toast.success('Profile updated successfully!');
      navigate('/candidate/profile');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Edit Profile">
        <div className="card h-64 animate-pulse bg-slate-100" />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Edit Candidate Profile" subtitle="Update your details, skills, education, and links.">
      <div className="mb-4">
        <Link to="/candidate/profile" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] hover:text-[#142D5E]">
          <ArrowLeft className="h-4 w-4" /> Back to Profile
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
        {/* Basic Details */}
        <div className="card p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#142D5E]">Personal Details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Full Name *</label>
              <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="input-field" />
            </div>
            <div>
              <label className="label-text">Career Headline</label>
              <input
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="e.g. B.Tech CSE Student | React & Node.js"
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Phone Number</label>
              <input
                type="text"
                value={personalDetails.phone}
                onChange={(e) => setPersonalDetails({ ...personalDetails, phone: e.target.value })}
                placeholder="+91 98765 43210"
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">City</label>
              <input
                type="text"
                value={personalDetails.city}
                onChange={(e) => setPersonalDetails({ ...personalDetails, city: e.target.value })}
                placeholder="e.g. Bengaluru"
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">State</label>
              <input
                type="text"
                value={personalDetails.state}
                onChange={(e) => setPersonalDetails({ ...personalDetails, state: e.target.value })}
                placeholder="e.g. Karnataka"
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Expected Graduation Year</label>
              <input
                type="number"
                value={personalDetails.graduationYear}
                onChange={(e) => setPersonalDetails({ ...personalDetails, graduationYear: e.target.value })}
                placeholder="2028"
                className="input-field"
              />
            </div>
          </div>
          <div>
            <label className="label-text">Short Bio / Summary</label>
            <textarea
              rows={3}
              value={personalDetails.bio}
              onChange={(e) => setPersonalDetails({ ...personalDetails, bio: e.target.value })}
              placeholder="Summarize your technical interests, coursework, and career goals..."
              className="input-field"
            />
          </div>
        </div>

        {/* Skills */}
        <div className="card p-6 space-y-3">
          <h2 className="font-display text-lg font-bold text-[#142D5E]">Technical & Core Skills</h2>
          <p className="text-xs text-[#64748B]">
            Separate skills with commas (used directly for the Smart Skill Match Indicator).
          </p>
          <input
            type="text"
            value={skillsText}
            onChange={(e) => setSkillsText(e.target.value)}
            placeholder="HTML, CSS, JavaScript, React, Node.js, Express.js, MongoDB, Git"
            className="input-field"
          />
        </div>

        {/* Education */}
        <div className="card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#142D5E]">Education</h2>
            <button type="button" onClick={addEducation} className="btn-secondary py-1.5 text-xs">
              <Plus className="h-3.5 w-3.5" /> Add Education
            </button>
          </div>
          {education.map((ed, idx) => (
            <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 space-y-3">
              <div className="flex justify-between">
                <span className="text-xs font-bold uppercase text-[#64748B]">Education #{idx + 1}</span>
                <button type="button" onClick={() => removeEducation(idx)} className="text-xs text-rose-600 hover:underline inline-flex items-center gap-1">
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="Institution / University *"
                  value={ed.institution}
                  onChange={(e) => updateEducation(idx, 'institution', e.target.value)}
                  className="input-field"
                />
                <input
                  type="text"
                  placeholder="Degree (e.g. B.Tech) *"
                  value={ed.degree}
                  onChange={(e) => updateEducation(idx, 'degree', e.target.value)}
                  className="input-field"
                />
                <input
                  type="text"
                  placeholder="Field of Study (e.g. CSE)"
                  value={ed.fieldOfStudy || ''}
                  onChange={(e) => updateEducation(idx, 'fieldOfStudy', e.target.value)}
                  className="input-field"
                />
                <input
                  type="text"
                  placeholder="Grade / CGPA (e.g. 8.9 CGPA)"
                  value={ed.grade || ''}
                  onChange={(e) => updateEducation(idx, 'grade', e.target.value)}
                  className="input-field"
                />
                <input
                  type="number"
                  placeholder="Start Year"
                  value={ed.startYear || ''}
                  onChange={(e) => updateEducation(idx, 'startYear', Number(e.target.value))}
                  className="input-field"
                />
                <input
                  type="number"
                  placeholder="End Year"
                  value={ed.endYear || ''}
                  onChange={(e) => updateEducation(idx, 'endYear', Number(e.target.value))}
                  className="input-field"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Experience */}
        <div className="card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#142D5E]">Experience & Projects</h2>
            <button type="button" onClick={addExperience} className="btn-secondary py-1.5 text-xs">
              <Plus className="h-3.5 w-3.5" /> Add Experience
            </button>
          </div>
          {experience.map((ex, idx) => (
            <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 space-y-3">
              <div className="flex justify-between">
                <span className="text-xs font-bold uppercase text-[#64748B]">Experience #{idx + 1}</span>
                <button type="button" onClick={() => removeExperience(idx)} className="text-xs text-rose-600 hover:underline inline-flex items-center gap-1">
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="Organization / Project *"
                  value={ex.company}
                  onChange={(e) => updateExperience(idx, 'company', e.target.value)}
                  className="input-field"
                />
                <input
                  type="text"
                  placeholder="Role / Title *"
                  value={ex.role}
                  onChange={(e) => updateExperience(idx, 'role', e.target.value)}
                  className="input-field"
                />
                <input
                  type="text"
                  placeholder="Start Date (e.g. Jan 2025)"
                  value={ex.startDate || ''}
                  onChange={(e) => updateExperience(idx, 'startDate', e.target.value)}
                  className="input-field"
                />
                <input
                  type="text"
                  placeholder="End Date (e.g. Present)"
                  value={ex.endDate || ''}
                  onChange={(e) => updateExperience(idx, 'endDate', e.target.value)}
                  className="input-field"
                />
              </div>
              <textarea
                rows={2}
                placeholder="Key achievements or work done..."
                value={ex.description || ''}
                onChange={(e) => updateExperience(idx, 'description', e.target.value)}
                className="input-field"
              />
            </div>
          ))}
        </div>

        {/* Social & Portfolio Links */}
        <div className="card p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#142D5E]">Links</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label-text">Portfolio URL</label>
              <input
                type="url"
                value={portfolioUrl}
                onChange={(e) => setPortfolioUrl(e.target.value)}
                placeholder="https://yourportfolio.dev"
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">GitHub URL</label>
              <input
                type="url"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="https://github.com/username"
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">LinkedIn URL</label>
              <input
                type="url"
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                placeholder="https://linkedin.com/in/username"
                className="input-field"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <Link to="/candidate/profile" className="btn-secondary">
            Cancel
          </Link>
          <button type="submit" disabled={saving} className="btn-primary px-6">
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Profile Changes'}
          </button>
        </div>
      </form>
    </DashboardLayout>
  );
}

export default CandidateEditProfilePage;
