import { Bookmark, MapPin, Briefcase, Clock, IndianRupee, ArrowRight, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import CompanyLogo from './CompanyLogo';
import { FresherBadge, VerifiedBadge } from './Badges';
import SkillMatchCard from './SkillMatchCard';
import { formatRelativeDate, formatSalary } from '../utils/formatters';

export function JobCard({
  job,
  onToggleSave,
  showSave = true,
  savingId = null,
}) {
  const company = job.companyId || {};
  const isSaved = Boolean(job.isSaved);
  const isApplied = Boolean(job.hasApplied);

  return (
    <article className="card group flex flex-col justify-between p-5 transition-shadow hover:shadow-elevated">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3.5">
            <CompanyLogo company={company} size="md" />
            <div>
              <Link
                to={`/jobs/${job._id}`}
                className="font-display text-base font-bold text-[#142D5E] transition-colors group-hover:text-[#2563EB] line-clamp-1"
              >
                {job.title}
              </Link>
              <div className="mt-0.5 flex flex-wrap items-center gap-2 text-sm text-[#64748B]">
                <Link
                  to={`/companies/${company._id}`}
                  className="font-medium text-[#172033] hover:text-[#2563EB]"
                >
                  {company.companyName || 'Verified Employer'}
                </Link>
                {company.verificationStatus === 'Verified' && (
                  <VerifiedBadge status="Verified" compact />
                )}
              </div>
            </div>
          </div>

          {showSave && onToggleSave && (
            <button
              type="button"
              onClick={() => onToggleSave(job._id, isSaved)}
              disabled={savingId === job._id}
              aria-label={isSaved ? 'Remove from saved jobs' : 'Save job'}
              className={`rounded-xl border p-2 transition-colors ${
                isSaved
                  ? 'border-[#2563EB] bg-[#EFF6FF] text-[#2563EB]'
                  : 'border-slate-200 text-slate-400 hover:border-slate-300 hover:text-[#142D5E]'
              }`}
            >
              <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
            </button>
          )}
        </div>

        {/* Meta tags */}
        <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium text-[#64748B]">
          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[#172033]">
            <Briefcase className="h-3.5 w-3.5 text-[#2563EB]" />
            {job.jobType}
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[#172033]">
            {job.workMode}
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1">
            <MapPin className="h-3.5 w-3.5" />
            {job.location}
          </span>
          {job.fresherFriendly && <FresherBadge />}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[#64748B]">
          <span className="inline-flex items-center gap-1 font-semibold text-[#172033]">
            <IndianRupee className="h-3.5 w-3.5 text-[#16A34A]" />
            {formatSalary(job.salaryOrStipend)}
          </span>
          <span>{job.experienceLevel}</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {formatRelativeDate(job.createdAt)}
          </span>
        </div>

        {/* Skills */}
        {Array.isArray(job.skills) && job.skills.length > 0 && (
          <div className="mt-3.5 flex flex-wrap gap-1.5">
            {job.skills.slice(0, 4).map((skill) => (
              <span
                key={skill}
                className="rounded-lg bg-[#EFF6FF] px-2.5 py-0.5 text-xs font-medium text-[#142D5E]"
              >
                {skill}
              </span>
            ))}
            {job.skills.length > 4 && (
              <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-xs font-medium text-[#64748B]">
                +{job.skills.length - 4} more
              </span>
            )}
          </div>
        )}

        {/* Candidate Skill Match */}
        {job.skillMatch && <SkillMatchCard skillMatch={job.skillMatch} compact />}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        <span className="text-xs text-[#64748B]">
          Deadline: {new Date(job.deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
        </span>
        {isApplied ? (
          <Link
            to={`/jobs/${job._id}`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-[#16A34A]"
          >
            <CheckCircle className="h-4 w-4" /> Applied
          </Link>
        ) : (
          <Link
            to={`/jobs/${job._id}`}
            className="btn-primary px-3.5 py-2 text-xs"
          >
            View & Apply <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
    </article>
  );
}

export default JobCard;
