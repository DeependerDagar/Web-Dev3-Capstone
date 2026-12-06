import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, FileText, Globe, Github, Linkedin, GraduationCap, Briefcase, MapPin } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import CareerReadinessMeter from '../../components/CareerReadinessMeter';
import api, { getApiErrorMessage } from '../../services/api';
import toast from 'react-hot-toast';

export function CandidateProfilePage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await api.get('/candidates/profile');
        if (active) setData(res.data?.data || null);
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

  if (loading) {
    return (
      <DashboardLayout title="My Profile">
        <div className="card h-64 animate-pulse bg-slate-100" />
      </DashboardLayout>
    );
  }

  const user = data?.user || {};
  const profile = data?.profile || {};

  return (
    <DashboardLayout
      title="My Candidate Profile"
      subtitle="Keep your profile updated for higher Career Readiness and accurate Skill Match scores."
    >
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="card p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#142D5E]">{user.name}</h2>
                <p className="mt-1 text-sm font-medium text-[#2563EB]">
                  {profile.headline || 'Add a career headline (e.g. B.Tech CSE Student | MERN Developer)'}
                </p>
                <div className="mt-2 flex flex-wrap gap-3 text-xs text-[#64748B]">
                  <span>{user.email}</span>
                  {profile.personalDetails?.city && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {profile.personalDetails.city}
                      {profile.personalDetails.state ? `, ${profile.personalDetails.state}` : ''}
                    </span>
                  )}
                  {profile.personalDetails?.phone && <span>{profile.personalDetails.phone}</span>}
                </div>
              </div>

              <Link to="/candidate/profile/edit" className="btn-primary text-xs">
                <Edit3 className="h-3.5 w-3.5" /> Edit Profile
              </Link>
            </div>

            {profile.personalDetails?.bio && (
              <p className="mt-4 border-t border-slate-100 pt-4 text-sm leading-relaxed text-[#172033]">
                {profile.personalDetails.bio}
              </p>
            )}

            {/* Links */}
            <div className="mt-4 flex flex-wrap gap-3">
              {profile.portfolioUrl && (
                <a
                  href={profile.portfolioUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary py-1.5 text-xs"
                >
                  <Globe className="h-3.5 w-3.5 text-[#2563EB]" /> Portfolio
                </a>
              )}
              {profile.githubUrl && (
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary py-1.5 text-xs"
                >
                  <Github className="h-3.5 w-3.5" /> GitHub
                </a>
              )}
              {profile.linkedinUrl && (
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary py-1.5 text-xs"
                >
                  <Linkedin className="h-3.5 w-3.5 text-[#2563EB]" /> LinkedIn
                </a>
              )}
            </div>
          </div>

          {/* Skills */}
          <div className="card p-6">
            <h3 className="font-display text-base font-bold text-[#142D5E]">Skills</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {profile.skills?.length > 0 ? (
                profile.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-xl bg-[#EFF6FF] px-3 py-1.5 text-xs font-semibold text-[#142D5E]"
                  >
                    {skill}
                  </span>
                ))
              ) : (
                <p className="text-sm text-[#64748B]">No skills added yet.</p>
              )}
            </div>
          </div>

          {/* Education */}
          <div className="card p-6">
            <h3 className="flex items-center gap-2 font-display text-base font-bold text-[#142D5E]">
              <GraduationCap className="h-5 w-5 text-[#2563EB]" /> Education
            </h3>
            <div className="mt-4 space-y-4">
              {profile.education?.length > 0 ? (
                profile.education.map((edu, idx) => (
                  <div key={edu._id || idx} className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                    <p className="font-semibold text-[#142D5E]">
                      {edu.degree} {edu.fieldOfStudy ? `in ${edu.fieldOfStudy}` : ''}
                    </p>
                    <p className="text-sm text-[#64748B]">{edu.institution}</p>
                    <p className="mt-1 text-xs text-[#64748B]">
                      {edu.startYear || ''} - {edu.current ? 'Present' : edu.endYear || ''}
                      {edu.grade ? ` • ${edu.grade}` : ''}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-[#64748B]">No education details added yet.</p>
              )}
            </div>
          </div>

          {/* Experience */}
          <div className="card p-6">
            <h3 className="flex items-center gap-2 font-display text-base font-bold text-[#142D5E]">
              <Briefcase className="h-5 w-5 text-[#2563EB]" /> Experience & Projects
            </h3>
            <div className="mt-4 space-y-4">
              {profile.experience?.length > 0 ? (
                profile.experience.map((exp, idx) => (
                  <div key={exp._id || idx} className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                    <p className="font-semibold text-[#142D5E]">{exp.role}</p>
                    <p className="text-sm font-medium text-[#2563EB]">{exp.company}</p>
                    <p className="mt-0.5 text-xs text-[#64748B]">
                      {exp.startDate} - {exp.current ? 'Present' : exp.endDate}
                    </p>
                    {exp.description && (
                      <p className="mt-2 text-sm text-[#172033]">{exp.description}</p>
                    )}
                  </div>
                ))
              ) : (
                <p className="text-sm text-[#64748B]">No experience entries added yet.</p>
              )}
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          <CareerReadinessMeter readiness={data?.careerReadiness} />

          <div className="card p-5">
            <h3 className="flex items-center gap-2 font-display text-base font-bold text-[#142D5E]">
              <FileText className="h-4 w-4 text-[#2563EB]" /> Resume Status
            </h3>
            {profile.resumePath ? (
              <div className="mt-3 space-y-3">
                <p className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
                  ✓ {profile.resumeOriginalName}
                </p>
                <Link to="/candidate/resume" className="btn-secondary w-full text-xs">
                  Manage or Replace Resume
                </Link>
              </div>
            ) : (
              <div className="mt-3 space-y-3">
                <p className="text-xs text-[#64748B]">No PDF resume uploaded yet.</p>
                <Link to="/candidate/resume" className="btn-primary w-full text-xs">
                  Upload Resume Now
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default CandidateProfilePage;
