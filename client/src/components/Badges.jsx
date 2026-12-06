import { BadgeCheck, Clock, AlertCircle, Sparkles } from 'lucide-react';
import { getStatusBadgeClasses } from '../utils/formatters';

export function StatusBadge({ status, className = '' }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getStatusBadgeClasses(
        status
      )} ${className}`}
    >
      {status}
    </span>
  );
}

export function VerifiedBadge({ status = 'Verified', compact = false }) {
  if (status === 'Verified') {
    return (
      <span
        title="Verified Employer by CareerBridge Admin"
        className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200"
      >
        <BadgeCheck className="h-3.5 w-3.5 text-[#16A34A]" />
        {!compact && <span>Verified</span>}
      </span>
    );
  }

  if (status === 'Pending') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700 ring-1 ring-inset ring-amber-200">
        <Clock className="h-3.5 w-3.5" />
        <span>Pending Verification</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700 ring-1 ring-inset ring-rose-200">
      <AlertCircle className="h-3.5 w-3.5" />
      <span>{status}</span>
    </span>
  );
}

export function FresherBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-[#16A34A] ring-1 ring-inset ring-emerald-200">
      <Sparkles className="h-3 w-3" />
      <span>Fresher Friendly</span>
    </span>
  );
}
