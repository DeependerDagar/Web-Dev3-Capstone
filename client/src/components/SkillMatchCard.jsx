import { CheckCircle2, AlertTriangle, Info } from 'lucide-react';
import { Link } from 'react-router-dom';

export function SkillMatchCard({ skillMatch, compact = false }) {
  if (!skillMatch) return null;

  if (!skillMatch.available) {
    if (compact) return null;
    return (
      <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-4 text-sm text-[#172033]">
        <div className="flex items-start gap-2.5">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
          <div>
            <p className="font-semibold text-[#142D5E]">Skill Match Unavailable</p>
            <p className="mt-0.5 text-xs text-[#64748B]">{skillMatch.reason}</p>
            <Link
              to="/candidate/profile/edit"
              className="mt-2 inline-block text-xs font-semibold text-[#2563EB] hover:underline"
            >
              Update your skills →
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { percentage, matchedCount, totalRequired, matchedSkills = [], missingSkills = [] } =
    skillMatch;

  const barColor =
    percentage >= 75
      ? 'bg-[#16A34A]'
      : percentage >= 45
        ? 'bg-[#2563EB]'
        : 'bg-amber-500';

  if (compact) {
    return (
      <div className="mt-3 rounded-xl bg-slate-50 p-2.5">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="font-semibold text-[#142D5E]">
            Skill Match ({matchedCount}/{totalRequired})
          </span>
          <span className="font-bold text-[#172033]">{percentage}%</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className={`h-full rounded-full ${barColor}`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h4 className="font-display text-base font-bold text-[#142D5E]">
            Smart Skill Match
          </h4>
          <p className="text-xs text-[#64748B]">
            Rule-based match: {matchedCount} of {totalRequired} required skills found in your profile
          </p>
        </div>
        <span className="rounded-xl bg-[#EFF6FF] px-3 py-1.5 font-display text-lg font-bold text-[#2563EB]">
          {percentage}%
        </span>
      </div>

      <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all ${barColor}`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#16A34A]">
            <CheckCircle2 className="h-3.5 w-3.5" /> Matched Skills ({matchedSkills.length})
          </p>
          <div className="flex flex-wrap gap-1.5">
            {matchedSkills.length > 0 ? (
              matchedSkills.map((s) => (
                <span
                  key={s}
                  className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-200"
                >
                  {s}
                </span>
              ))
            ) : (
              <span className="text-xs text-[#64748B]">None matched yet</span>
            )}
          </div>
        </div>

        <div>
          <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-amber-700">
            <AlertTriangle className="h-3.5 w-3.5" /> Missing Skills ({missingSkills.length})
          </p>
          <div className="flex flex-wrap gap-1.5">
            {missingSkills.length > 0 ? (
              missingSkills.map((s) => (
                <span
                  key={s}
                  className="rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 ring-1 ring-amber-200"
                >
                  {s}
                </span>
              ))
            ) : (
              <span className="text-xs text-[#16A34A] font-medium">All required skills matched!</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default SkillMatchCard;
