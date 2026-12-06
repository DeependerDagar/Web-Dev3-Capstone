export function formatDate(dateString) {
  if (!dateString) return 'N/A';
  const d = new Date(dateString);
  if (Number.isNaN(d.getTime())) return String(dateString);
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatRelativeDate(dateString) {
  if (!dateString) return '';
  const d = new Date(dateString);
  const diffDays = Math.floor((Date.now() - d.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays <= 0) return 'Today';
  if (diffDays === 1) return '1 day ago';
  if (diffDays < 30) return `${diffDays} days ago`;
  return formatDate(dateString);
}

export function formatSalary(salaryObj) {
  if (!salaryObj) return 'Not disclosed';
  if (salaryObj.displayText) return salaryObj.displayText;
  const { min, max, period = 'year' } = salaryObj;
  if (!min && !max) return 'Not disclosed';
  const fmt = (val) => {
    if (period === 'year' && val >= 100000) {
      return `₹${(val / 100000).toFixed(1)} LPA`;
    }
    return `₹${Number(val).toLocaleString('en-IN')}`;
  };
  if (min && max && min !== max) {
    return period === 'year'
      ? `${fmt(min)} - ${fmt(max)}`
      : `${fmt(min)} - ${fmt(max)} / ${period}`;
  }
  const single = fmt(max || min);
  return period === 'year' ? single : `${single} / ${period}`;
}

export function getStatusBadgeClasses(status) {
  const map = {
    Applied: 'bg-blue-50 text-blue-700 border-blue-200',
    'Under Review': 'bg-amber-50 text-amber-700 border-amber-200',
    Shortlisted: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    'Interview Scheduled': 'bg-purple-50 text-purple-700 border-purple-200',
    Hired: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Rejected: 'bg-rose-50 text-rose-700 border-rose-200',
    Published: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Draft: 'bg-slate-100 text-slate-700 border-slate-200',
    Closed: 'bg-rose-50 text-rose-700 border-rose-200',
    Verified: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Pending: 'bg-amber-50 text-amber-700 border-amber-200',
    Unverified: 'bg-slate-100 text-slate-600 border-slate-200',
    Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Suspended: 'bg-rose-50 text-rose-700 border-rose-200',
    Dismissed: 'bg-slate-100 text-slate-600 border-slate-200',
    'Listing Removed': 'bg-rose-50 text-rose-700 border-rose-200',
  };
  return map[status] || 'bg-slate-100 text-slate-700 border-slate-200';
}

export function getDashboardPathByRole(role) {
  if (role === 'Candidate') return '/candidate/dashboard';
  if (role === 'Recruiter') return '/recruiter/dashboard';
  if (role === 'Admin') return '/admin/dashboard';
  return '/';
}
