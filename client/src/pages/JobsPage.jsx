import { useEffect, useState, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Search, SlidersHorizontal, RotateCcw, Briefcase } from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import JobCard from '../components/JobCard';
import { EmptyState, Pagination, SkeletonCard } from '../components/CommonUI';
import api, { getApiErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export function JobsPage({ defaultJobType = '' }) {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [filters, setFilters] = useState({
    keyword: searchParams.get('keyword') || '',
    location: searchParams.get('location') || '',
    company: searchParams.get('company') || '',
    category: searchParams.get('category') || '',
    jobType: defaultJobType || searchParams.get('jobType') || '',
    workMode: searchParams.get('workMode') || '',
    experienceLevel: searchParams.get('experienceLevel') || '',
    fresherFriendly: searchParams.get('fresherFriendly') === 'true',
    skills: searchParams.get('skills') || '',
    minSalary: searchParams.get('minSalary') || '',
    sort: searchParams.get('sort') || 'newest',
  });

  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);
  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);

  useEffect(() => {
    if (defaultJobType) {
      setFilters((prev) => ({ ...prev, jobType: defaultJobType }));
    }
  }, [defaultJobType]);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 9,
        sort: filters.sort,
      };
      if (filters.keyword.trim()) params.keyword = filters.keyword.trim();
      if (filters.location.trim()) params.location = filters.location.trim();
      if (filters.company.trim()) params.company = filters.company.trim();
      if (filters.category.trim()) params.category = filters.category.trim();
      if (filters.jobType) params.jobType = filters.jobType;
      if (filters.workMode) params.workMode = filters.workMode;
      if (filters.experienceLevel) params.experienceLevel = filters.experienceLevel;
      if (filters.fresherFriendly) params.fresherFriendly = 'true';
      if (filters.skills.trim()) params.skills = filters.skills.trim();
      if (filters.minSalary) params.minSalary = filters.minSalary;

      const res = await api.get('/jobs', { params });
      setJobs(res.data?.data?.jobs || []);
      setPagination(res.data?.data?.pagination || { total: 0, page: 1, totalPages: 1 });
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const handleFilterChange = (key, value) => {
    setPage(1);
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleReset = () => {
    setPage(1);
    setSearchParams({});
    setFilters({
      keyword: '',
      location: '',
      company: '',
      category: '',
      jobType: defaultJobType || '',
      workMode: '',
      experienceLevel: '',
      fresherFriendly: false,
      skills: '',
      minSalary: '',
      sort: 'newest',
    });
  };

  const handleToggleSave = async (jobId, isSaved) => {
    if (!user) {
      toast.error('Please log in as a candidate to save opportunities.');
      navigate('/login');
      return;
    }
    if (user.role !== 'Candidate') {
      toast.error('Only candidate accounts can save jobs.');
      return;
    }
    setSavingId(jobId);
    try {
      if (isSaved) {
        await api.delete(`/saved-jobs/${jobId}`);
        toast.success('Removed from saved jobs');
      } else {
        await api.post('/saved-jobs', { jobId });
        toast.success('Job saved!');
      }
      setJobs((prev) =>
        prev.map((j) => (j._id === jobId ? { ...j, isSaved: !isSaved } : j))
      );
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSavingId(null);
    }
  };

  const isInternshipView = defaultJobType === 'Internship' || filters.jobType === 'Internship';

  return (
    <PublicLayout>
      <section className="border-b border-slate-200 bg-white py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-2xl font-bold text-[#142D5E] sm:text-3xl">
            {isInternshipView ? 'Find Internships' : 'Find Jobs & Internships'}
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Search verified openings by role, skills, location, work mode, and fresher-friendly eligibility.
          </p>

          {/* Top quick search bar */}
          <div className="mt-5 grid gap-3 sm:grid-cols-4">
            <div className="relative sm:col-span-2">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-[#64748B]" />
              <input
                type="text"
                value={filters.keyword}
                onChange={(e) => handleFilterChange('keyword', e.target.value)}
                placeholder="Search title, keyword, or skill (e.g. React)"
                className="input-field pl-10"
              />
            </div>
            <input
              type="text"
              value={filters.location}
              onChange={(e) => handleFilterChange('location', e.target.value)}
              placeholder="City or Remote"
              className="input-field"
            />
            <select
              value={filters.sort}
              onChange={(e) => handleFilterChange('sort', e.target.value)}
              className="input-field"
              aria-label="Sort listings"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="deadline">Sort: Earliest Deadline</option>
              <option value="salaryHigh">Sort: Highest Salary/Stipend</option>
            </select>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-4">
          {/* Sidebar Filters */}
          <aside className="card h-fit p-5 lg:col-span-1">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="flex items-center gap-2 font-display text-base font-bold text-[#142D5E]">
                <SlidersHorizontal className="h-4 w-4 text-[#2563EB]" /> Filters
              </h2>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
              >
                <RotateCcw className="h-3 w-3" /> Reset
              </button>
            </div>

            <div className="mt-4 space-y-4">
              {!defaultJobType && (
                <div>
                  <label className="label-text">Job Type</label>
                  <select
                    value={filters.jobType}
                    onChange={(e) => handleFilterChange('jobType', e.target.value)}
                    className="input-field"
                  >
                    <option value="">All Types</option>
                    <option value="Internship">Internship</option>
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                  </select>
                </div>
              )}

              <div>
                <label className="label-text">Work Mode</label>
                <select
                  value={filters.workMode}
                  onChange={(e) => handleFilterChange('workMode', e.target.value)}
                  className="input-field"
                >
                  <option value="">All Work Modes</option>
                  <option value="Remote">Remote</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="On-site">On-site</option>
                </select>
              </div>

              <div>
                <label className="label-text">Experience Level</label>
                <select
                  value={filters.experienceLevel}
                  onChange={(e) => handleFilterChange('experienceLevel', e.target.value)}
                  className="input-field"
                >
                  <option value="">Any Level</option>
                  <option value="No Experience Required">No Experience Required</option>
                  <option value="Fresher">Fresher</option>
                  <option value="Entry Level">Entry Level</option>
                  <option value="Mid Level">Mid Level</option>
                  <option value="Senior">Senior</option>
                </select>
              </div>

              <div>
                <label className="label-text">Company Name</label>
                <input
                  type="text"
                  value={filters.company}
                  onChange={(e) => handleFilterChange('company', e.target.value)}
                  placeholder="e.g. NovaPulse"
                  className="input-field"
                />
              </div>

              <div>
                <label className="label-text">Skills (comma separated)</label>
                <input
                  type="text"
                  value={filters.skills}
                  onChange={(e) => handleFilterChange('skills', e.target.value)}
                  placeholder="React, Node.js, Python"
                  className="input-field"
                />
              </div>

              <div>
                <label className="label-text">Min Salary / Stipend (₹)</label>
                <input
                  type="number"
                  min="0"
                  value={filters.minSalary}
                  onChange={(e) => handleFilterChange('minSalary', e.target.value)}
                  placeholder="e.g. 15000"
                  className="input-field"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
                <input
                  type="checkbox"
                  checked={filters.fresherFriendly}
                  onChange={(e) => handleFilterChange('fresherFriendly', e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-[#16A34A] focus:ring-[#16A34A]"
                />
                <span className="text-sm font-semibold text-[#142D5E]">
                  Fresher Friendly Only
                </span>
              </label>
            </div>
          </aside>

          {/* Job Results */}
          <div className="lg:col-span-3">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm text-[#64748B]">
                Showing <strong className="text-[#172033]">{jobs.length}</strong> of{' '}
                <strong className="text-[#172033]">{pagination.total}</strong> opportunities
              </p>
              {filters.category && (
                <button
                  type="button"
                  onClick={() => handleFilterChange('category', '')}
                  className="rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#2563EB]"
                >
                  Category: {filters.category} ×
                </button>
              )}
            </div>

            {loading ? (
              <div className="grid gap-5 md:grid-cols-2">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <SkeletonCard key={idx} />
                ))}
              </div>
            ) : jobs.length === 0 ? (
              <EmptyState
                icon={Briefcase}
                title="No matching opportunities found"
                description="Try clearing a few filters or searching with broader keywords."
                action={
                  <button type="button" onClick={handleReset} className="btn-primary">
                    Clear All Filters
                  </button>
                }
              />
            ) : (
              <>
                <div className="grid gap-5 md:grid-cols-2">
                  {jobs.map((job) => (
                    <JobCard
                      key={job._id}
                      job={job}
                      onToggleSave={handleToggleSave}
                      savingId={savingId}
                      showSave={!user || user.role === 'Candidate'}
                    />
                  ))}
                </div>
                <Pagination
                  page={pagination.page}
                  totalPages={pagination.totalPages}
                  onPageChange={setPage}
                />
              </>
            )}
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}

export default JobsPage;
