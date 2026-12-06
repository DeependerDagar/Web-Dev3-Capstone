import { CheckCircle2, Circle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export function CareerReadinessMeter({ readiness }) {
  if (!readiness) return null;

  const { percentage = 0, sections = [], missingSections = [] } = readiness;
  const ringColor =
    percentage >= 80
      ? 'text-[#16A34A]'
      : percentage >= 50
        ? 'text-[#2563EB]'
        : 'text-amber-500';

  return (
    <div className="card p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
            Career Readiness Meter
          </span>
          <h3 className="mt-1 font-display text-lg font-bold text-[#142D5E]">
            Profile Strength: {percentage}%
          </h3>
          <p className="text-sm text-[#64748B]">
            Transparent checklist based on your completed profile sections.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-2xl bg-[#F5F7FB] px-4 py-3">
          <span className={`font-display text-2xl font-extrabold ${ringColor}`}>
            {percentage}%
          </span>
          <span className="text-xs font-medium text-[#64748B]">
            {readiness.completedCount}/{readiness.totalCount}
            <br />
            sections
          </span>
        </div>
      </div>

      <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#142D5E] to-[#2563EB] transition-all"
          style={{ width: `${percentage}%` }}
        />
      </div>

      <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
        {sections.map((sec) => (
          <div
            key={sec.key}
            className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm ${
              sec.completed
                ? 'border-emerald-200/80 bg-emerald-50/50 text-[#172033]'
                : 'border-slate-200 bg-white text-[#64748B]'
            }`}
          >
            <div className="flex items-center gap-2">
              {sec.completed ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#16A34A]" />
              ) : (
                <Circle className="h-4 w-4 shrink-0 text-slate-300" />
              )}
              <span className="font-medium">{sec.label}</span>
            </div>
            <span className="text-xs font-semibold text-[#64748B]">{sec.weight}%</span>
          </div>
        ))}
      </div>

      {missingSections.length > 0 && (
        <div className="mt-5 rounded-xl border border-blue-100 bg-[#EFF6FF]/60 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#142D5E]">
            Next Steps to Reach 100%
          </p>
          <ul className="mt-2 space-y-2">
            {missingSections.slice(0, 2).map((item) => (
              <li
                key={item.key}
                className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#172033]"
              >
                <span>{item.suggestion}</span>
                <Link
                  to={item.actionPath}
                  className="inline-flex items-center gap-1 font-semibold text-[#2563EB] hover:underline"
                >
                  Complete <ArrowRight className="h-3 w-3" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default CareerReadinessMeter;
