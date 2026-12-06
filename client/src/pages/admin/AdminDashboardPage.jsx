import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  UserCheck,
  Building2,
  Briefcase,
  GraduationCap,
  ShieldAlert,
  Flag,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { StatusBadge, VerifiedBadge } from '../../components/Badges';
import api, { getApiErrorMessage } from '../../services/api';
import { formatDate } from '../../utils/formatters';
import toast from 'react-hot-toast';

export function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await api.get('/admin/dashboard');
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
      <DashboardLayout title="Admin Dashboard" subtitle="Loading platform metrics...">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="card h-28 animate-pulse bg-slate-100" />
          ))}
        </div>
      </DashboardLayout>
    );
  }

  const s = data?.stats || {};
  const cards = [
    { label: 'Total Users', value: s.totalUsers ?? 0, icon: Users, color: 'text-[#142D5E] bg-slate-100' },
    { label: 'Candidates', value: s.totalCandidates ?? 0, icon: UserCheck, color: 'text-[#2563EB] bg-[#EFF6FF]' },
    { label: 'Recruiters', value: s.totalRecruiters ?? 0, icon: Building2, color: 'text-indigo-600 bg-indigo-50' },
    { label: 'Total Companies', value: s.totalCompanies ?? 0, icon: Building2, color: 'text-emerald-700 bg-emerald-50' },
    { label: 'Jobs (Full/Part-time)', value: s.totalJobs ?? 0, icon: Briefcase, color: 'text-[#142D5E] bg-slate-100' },
    { label: 'Internships', value: s.totalInternships ?? 0, icon: GraduationCap, color: 'text-[#2563EB] bg-[#EFF6FF]' },
    { label: 'Pending Verifications', value: s.pendingVerifications ?? 0, icon: ShieldAlert, color: 'text-amber-700 bg-amber-50' },
    { label: 'Pending Reports', value: s.pendingReports ?? 0, icon: Flag, color: 'text-rose-700 bg-rose-50' },
  ];

  return (
    <DashboardLayout
      title="Administrator Overview"
      subtitle="Monitor users, verify employers, moderate listings, and review reports."
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="card p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#64748B]">{item.label}</span>
                <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${item.color}`}>
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 font-display text-2xl font-extrabold text-[#142D5E]">
                {item.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Action Shortcuts */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link to="/admin/companies" className="card flex items-center justify-between p-4 hover:border-[#2563EB]">
          <div>
            <p className="text-sm font-bold text-[#142D5E]">Verify Companies</p>
            <p className="text-xs text-[#64748B]">{s.pendingVerifications ?? 0} pending review</p>
          </div>
          <ArrowRight className="h-4 w-4 text-[#2563EB]" />
        </Link>
        <Link to="/admin/reports" className="card flex items-center justify-between p-4 hover:border-[#2563EB]">
          <div>
            <p className="text-sm font-bold text-[#142D5E]">Review Reports</p>
            <p className="text-xs text-[#64748B]">{s.pendingReports ?? 0} open reports</p>
          </div>
          <ArrowRight className="h-4 w-4 text-[#2563EB]" />
        </Link>
        <Link to="/admin/users" className="card flex items-center justify-between p-4 hover:border-[#2563EB]">
          <div>
            <p className="text-sm font-bold text-[#142D5E]">Manage Users</p>
            <p className="text-xs text-[#64748B]">{s.totalUsers ?? 0} registered</p>
          </div>
          <ArrowRight className="h-4 w-4 text-[#2563EB]" />
        </Link>
        <Link to="/admin/statistics" className="card flex items-center justify-between p-4 hover:border-[#2563EB]">
          <div>
            <p className="text-sm font-bold text-[#142D5E]">Platform Statistics</p>
            <p className="text-xs text-[#64748B]">{s.totalApplications ?? 0} total applications</p>
          </div>
          <ArrowRight className="h-4 w-4 text-[#2563EB]" />
        </Link>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[#142D5E]">Recent Users</h2>
            <Link to="/admin/users" className="text-xs font-semibold text-[#2563EB] hover:underline">
              View all
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {data?.recentUsers?.map((u) => (
              <div key={u._id} className="flex items-center justify-between rounded-xl border border-slate-100 p-3 text-sm">
                <div>
                  <p className="font-semibold text-[#142D5E]">{u.name}</p>
                  <p className="text-xs text-[#64748B]">
                    {u.email} • {u.role}
                  </p>
                </div>
                <StatusBadge status={u.accountStatus} />
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[#142D5E]">Recent Listings</h2>
            <Link to="/admin/jobs" className="text-xs font-semibold text-[#2563EB] hover:underline">
              Manage jobs
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {data?.recentJobs?.map((j) => (
              <div key={j._id} className="flex items-center justify-between rounded-xl border border-slate-100 p-3 text-sm">
                <div>
                  <p className="font-semibold text-[#142D5E]">{j.title}</p>
                  <div className="mt-0.5 flex items-center gap-2 text-xs text-[#64748B]">
                    <span>{j.companyId?.companyName}</span>
                    <VerifiedBadge status={j.companyId?.verificationStatus} compact />
                    <span>• {formatDate(j.createdAt)}</span>
                  </div>
                </div>
                <StatusBadge status={j.status} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default AdminDashboardPage;
