import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  MapPin,
  Briefcase,
  GraduationCap,
  Code2,
  Database,
  Palette,
  Cloud,
  ShieldCheck,
  TrendingUp,
  CheckCircle2,
  ArrowRight,
  Building2,
  Sparkles,
  FileCheck2,
  Target,
} from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import JobCard from '../components/JobCard';
import CompanyLogo from '../components/CompanyLogo';
import { VerifiedBadge } from '../components/Badges';
import { SkeletonCard } from '../components/CommonUI';
import api, { getApiErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const CATEGORIES = [
  { name: 'Software Development', icon: Code2, countLabel: 'Frontend, Full-Stack & Web' },
  { name: 'Backend Engineering', icon: Database, countLabel: 'Node.js, Python & APIs' },
  { name: 'Data & Analytics', icon: TrendingUp, countLabel: 'SQL, Python & Insights' },
  { name: 'Design & Creative', icon: Palette, countLabel: 'UI/UX, Figma & Product' },
  { name: 'Cloud & DevOps', icon: Cloud, countLabel: 'Docker, Linux & AWS' },
  { name: 'Cyber Security', icon: ShieldCheck, countLabel: 'AppSec & Network Ops' },
];

export function HomePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');

  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [internships, setInternships] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);

  useEffect(() => {
    let active = true;
    async function loadHomeData() {
      try {
        const [jobsRes, internRes, compRes] = await Promise.all([
          api.get('/jobs', { params: { limit: 6 } }),
          api.get('/jobs', { params: { jobType: 'Internship', limit: 3 } }),
          api.get('/companies', { params: { verifiedOnly: 'true', limit: 4 } }),
        ]);
        if (!active) return;
        setFeaturedJobs(jobsRes.data?.data?.jobs || []);
        setInternships(internRes.data?.data?.jobs || []);
        setCompanies(compRes.data?.data?.companies || []);
      } catch {
        // Keep homepage usable even if API temporarily unavailable
      } finally {
        if (active) setLoading(false);
      }
    }
    loadHomeData();
    return () => {
      active = false;
    };
  }, [user]);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.set('keyword', keyword.trim());
    if (location.trim()) params.set('location', location.trim());
    navigate(`/jobs${params.toString() ? `?${params.toString()}` : ''}`);
  };

  const handleToggleSave = async (jobId, isSaved) => {
    if (!user) {
      toast.error('Please log in as a candidate to save jobs.');
      navigate('/login');
      return;
    }
    if (user.role !== 'Candidate') {
      toast.error('Only candidate accounts can bookmark opportunities.');
      return;
    }
    setSavingId(jobId);
    try {
      if (isSaved) {
        await api.delete(`/saved-jobs/${jobId}`);
        toast.success('Removed from saved jobs');
      } else {
        await api.post('/saved-jobs', { jobId });
        toast.success('Saved to your bookmarks');
      }
      const toggle = (list) =>
        list.map((item) => (item._id === jobId ? { ...item, isSaved: !isSaved } : item));
      setFeaturedJobs(toggle);
      setInternships(toggle);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSavingId(null);
    }
  };

  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#142D5E] via-[#1A3B7A] to-[#2563EB] py-16 text-white sm:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/5 blur-3xl"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-blue-100 ring-1 ring-white/20">
              <Sparkles className="h-3.5 w-3.5 text-emerald-300" />
              Student-First Job & Internship Platform
            </span>
            <h1 className="mt-5 font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
              Find Your Dream Job or Internship
            </h1>
            <p className="mt-4 text-base leading-relaxed text-blue-100/90 sm:text-lg">
              Discover opportunities, showcase your skills and take the next step in your career
              with CareerBridge.
            </p>

            {/* Search Bar */}
            <form
              onSubmit={handleHeroSearch}
              className="mt-8 rounded-2xl bg-white p-2.5 shadow-elevated sm:flex sm:items-center sm:gap-2"
            >
              <div className="flex flex-1 items-center gap-2.5 px-3 py-2">
                <Search className="h-5 w-5 shrink-0 text-[#64748B]" />
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Job title, skill (e.g. React, Node.js)"
                  className="w-full bg-transparent text-sm text-[#172033] placeholder:text-slate-400 focus:outline-none"
                />
              </div>
              <div className="hidden h-7 w-px bg-slate-200 sm:block" />
              <div className="flex flex-1 items-center gap-2.5 border-t border-slate-100 px-3 py-2 sm:border-t-0">
                <MapPin className="h-5 w-5 shrink-0 text-[#64748B]" />
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Location (e.g. Bengaluru, Remote)"
                  className="w-full bg-transparent text-sm text-[#172033] placeholder:text-slate-400 focus:outline-none"
                />
              </div>
              <button type="submit" className="btn-primary mt-2 w-full sm:mt-0 sm:w-auto px-6 py-3">
                Find Jobs
              </button>
            </form>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link to="/jobs" className="btn-secondary border-white/20 bg-white/10 text-white hover:bg-white/20">
                <Briefcase className="h-4 w-4" /> Find Jobs
              </Link>
              <Link to="/internships" className="btn-secondary bg-white text-[#142D5E] hover:bg-blue-50">
                <GraduationCap className="h-4 w-4 text-[#2563EB]" /> Browse Internships
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Job Categories */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#142D5E]">
              Popular Job Categories
            </h2>
            <p className="mt-1 text-sm text-[#64748B]">
              Explore openings tailored for B.Tech students, fresh graduates, and entry-level talent.
            </p>
          </div>
          <Link
            to="/jobs"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#2563EB] hover:underline"
          >
            View all openings <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.name}
                to={`/jobs?category=${encodeURIComponent(cat.name)}`}
                className="card flex items-center gap-4 p-5 transition-all hover:-translate-y-0.5 hover:border-[#2563EB]/40 hover:shadow-elevated"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
                  <Icon className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-[#142D5E]">{cat.name}</h3>
                  <p className="text-xs text-[#64748B]">{cat.countLabel}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Opportunities */}
      <section className="bg-white py-14 border-y border-slate-200/70">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#142D5E]">
                Featured Opportunities
              </h2>
              <p className="mt-1 text-sm text-[#64748B]">
                Live roles published by verified employers on CareerBridge.
              </p>
            </div>
            <Link
              to="/jobs"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#2563EB] hover:underline"
            >
              Explore all jobs <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-7 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {loading ? (
              Array.from({ length: 3 }).map((_, idx) => <SkeletonCard key={idx} />)
            ) : featuredJobs.length > 0 ? (
              featuredJobs.map((job) => (
                <JobCard
                  key={job._id}
                  job={job}
                  onToggleSave={handleToggleSave}
                  savingId={savingId}
                  showSave={!user || user.role === 'Candidate'}
                />
              ))
            ) : (
              <p className="col-span-full text-sm text-[#64748B]">
                No opportunities published yet. Seed the database or register as a recruiter to post.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Latest Internships */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-[#16A34A]">
              Fresher & Student Friendly
            </span>
            <h2 className="mt-2 font-display text-2xl font-bold text-[#142D5E]">
              Latest Internships
            </h2>
          </div>
          <Link
            to="/internships"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#2563EB] hover:underline"
          >
            Browse all internships <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-7 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {loading ? (
            Array.from({ length: 3 }).map((_, idx) => <SkeletonCard key={idx} />)
          ) : (
            internships.map((job) => (
              <JobCard
                key={job._id}
                job={job}
                onToggleSave={handleToggleSave}
                savingId={savingId}
                showSave={!user || user.role === 'Candidate'}
              />
            ))
          )}
        </div>
      </section>

      {/* Verified Companies */}
      <section className="bg-white py-14 border-y border-slate-200/70">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#142D5E]">
                Verified Companies
              </h2>
              <p className="mt-1 text-sm text-[#64748B]">
                Employers reviewed and approved by CareerBridge administrators before publishing jobs.
              </p>
            </div>
            <Link
              to="/companies"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#2563EB] hover:underline"
            >
              View company directory <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {companies.map((company) => (
              <Link
                key={company._id}
                to={`/companies/${company._id}`}
                className="card flex flex-col justify-between p-5 transition-shadow hover:shadow-elevated"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <CompanyLogo company={company} size="md" />
                    <VerifiedBadge status={company.verificationStatus} />
                  </div>
                  <h3 className="mt-4 font-display text-base font-bold text-[#142D5E]">
                    {company.companyName}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-[#2563EB]">{company.industry}</p>
                  <p className="mt-2 line-clamp-2 text-xs text-[#64748B]">
                    {company.description}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-[#64748B]">
                  <span>{company.location}</span>
                  <span className="font-semibold text-[#142D5E]">
                    {company.activeJobsCount || 0} open roles
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How CareerBridge Works */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="font-display text-2xl font-bold text-[#142D5E]">
            How CareerBridge Works
          </h2>
          <p className="mt-1 text-sm text-[#64748B]">
            A simple, structured hiring journey from profile setup to scheduled interviews.
          </p>
        </div>

        <div className="mt-9 grid gap-6 md:grid-cols-4">
          {[
            {
              step: '01',
              title: 'Build Your Profile',
              desc: 'Add your education, skills, projects, and upload a PDF resume with the Career Readiness Meter.',
              icon: FileCheck2,
            },
            {
              step: '02',
              title: 'Check Skill Match',
              desc: 'See a transparent rule-based skill match score on every listing before applying.',
              icon: Target,
            },
            {
              step: '03',
              title: 'Apply in One Click',
              desc: 'Submit your resume snapshot and cover note directly to verified employers.',
              icon: Briefcase,
            },
            {
              step: '04',
              title: 'Track Live Progress',
              desc: 'Follow your application timeline from Applied through Interview Scheduled and Hired.',
              icon: CheckCircle2,
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.step} className="card p-6">
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-display text-xl font-extrabold text-slate-200">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-[#142D5E]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm text-[#64748B]">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Why Choose CareerBridge */}
      <section className="bg-white py-14 border-t border-slate-200/70">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                Why CareerBridge
              </span>
              <h2 className="mt-2 font-display text-2xl font-bold text-[#142D5E] sm:text-3xl">
                Built Specifically for Students, Freshers & Transparent Hiring
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#64748B]">
                Unlike generic job boards cluttered with unverified listings, CareerBridge focuses on
                student readiness, verified employers, and clear feedback at every stage.
              </p>

              <ul className="mt-6 space-y-3.5 text-sm text-[#172033]">
                {[
                  'Admin-verified employer badges before jobs can be published',
                  'Transparent rule-based skill matching with missing skill insights',
                  'Dedicated Fresher-Friendly and No-Experience-Required filters',
                  'Authorized PDF resume storage with per-application access control',
                ].map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#16A34A]" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-3xl bg-gradient-to-br from-[#142D5E] to-[#2563EB] p-8 text-white shadow-elevated">
              <Building2 className="h-10 w-10 text-blue-200" />
              <h3 className="mt-4 font-display text-2xl font-bold">
                Ready to Launch Your Career or Hire Emerging Talent?
              </h3>
              <p className="mt-2 text-sm text-blue-100/90">
                Create your free candidate or recruiter account in under a minute and explore live
                MongoDB-backed workflows.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/register" className="btn-secondary bg-white text-[#142D5E] hover:bg-blue-50">
                  Create Free Account
                </Link>
                <Link
                  to="/jobs"
                  className="btn-secondary border-white/30 bg-transparent text-white hover:bg-white/10"
                >
                  Browse Opportunities
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

export default HomePage;
