import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  CheckCircle2,
  Users,
  Clock,
  Calendar,
  PlusCircle,
  Building2,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { StatusBadge, VerifiedBadge } from '../../components/Badges';
import api, { getApiErrorMessage } from '../../services/api';
import { formatDate } from '../../utils/formatters';
import toast from 'react-hot-toast';

export function RecruiterDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await api.get('/jobs/recruiter/dashboard');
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
      <DashboardLayout title="Recruiter Dashboard" subtitle="Loading hiring analytics...">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="card h-28 animate-pulse bg-slate-100" />
          ))}
        </div>
      </DashboardLayout>
    );
  }

  const company = data?.company;
  const stats = data?.stats || {};

  const statCards = [
    { label: 'Total Jobs Posted', value: stats.totalJobs ?? 0, icon: Briefcase, color: 'text-[#142D5E] bg-slate-100' },
    { label: 'Active Listings', value: stats.activeJobs ?? 0, icon: CheckCircle2, color: 'text-[#16A34A] bg-emerald-50' },
    { label: 'Total Applications', value: stats.totalApplications ?? 0, icon: Users, color: 'text-[#2563EB] bg-[#EFF6FF]' },
    { label: 'Pending Review', value: stats.pendingApplications ?? 0, icon: Clock, color: 'text-amber-600 bg-amber-50' },
    { label: 'Shortlisted', value: stats.shortlistedCandidates ?? 0, icon: CheckCircle2, color: 'text-indigo-600 bg-indigo-50' },
    { label: 'Interviews Scheduled', value: stats.interviewsScheduled ?? 0, icon: Calendar, color: 'text-purple-600 bg-purple-50' },
  ];

  return (
    <DashboardLayout
      title="Recruiter Dashboard"
      subtitle="Monitor active job listings, candidate applications, and scheduled interviews."
    >
      {/* Company Verification Status Banner */}
      {!company ? (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <div className="flex items-start gap-3">
            <Building2 className="mt-0.5 h-6 w-6 text-amber-700" />
            <div>
              <h2 className="font-display text-base font-bold text-amber-950">
                Complete Your Company Profile First
              </h2>
              <p className="text-sm text-amber-800">
                Create your company profile so an administrator can verify your organization before
                you publish openings.
              </p>
            </div>
          </div>
          <Link to="/recruiter/company" className="btn-primary">
            Create Company Profile
          </Link>
        </div>
      ) : company.verificationStatus !== 'Verified' ? (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-6 w-6 text-amber-700" />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-base font-bold text-amber-950">
                  {company.companyName}
                </h2>
                <VerifiedBadge status={company.verificationStatus} />
              </div>
              <p className="mt-1 text-sm text-amber-800">
                {company.verificationStatus === 'Pending'
                  ? 'Your company is awaiting Administrator approval. You can save job drafts now and publish once verified.'
                  : `Verification rejected: ${company.verificationNotes || 'Update your company profile and resubmit.'}`}
              </p>
            </div>
          </div>
          <Link to="/recruiter/company" className="btn-secondary">
            View Company Profile
          </Link>
        </div>
      ) : null}

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {statCards.map((item) => {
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

      {/* Quick Actions & Recent Applicants */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#142D5E]">Recent Applicants</h2>
            <Link
              to="/recruiter/applicants"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
            >
              Manage all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {data?.recentApplications?.length > 0 ? (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs uppercase text-[#64748B]">
                    <th className="py-2.5 pr-4">Candidate</th>
                    <th className="py-2.5 pr-4">Role</th>
                    <th className="py-2.5 pr-4">Applied</th>
                    <th className="py-2.5 pr-4">Status</th>
                    <th className="py-2.5 text-right">Review</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.recentApplications.map((app) => (
                    <tr key={app._id}>
                      <td className="py-3 pr-4 font-semibold text-[#142D5E]">
                        {app.candidateId?.name}
                      </td>
                      <td className="py-3 pr-4 text-[#64748B]">{app.jobId?.title}</td>
                      <td className="py-3 pr-4 text-xs text-[#64748B]">
                        {formatDate(app.appliedAt)}
                      </td>
                      <td className="py-3 pr-4">
                        <StatusBadge status={app.status} />
                      </td>
                      <td className="py-3 text-right">
                        <Link
                          to={`/recruiter/applicants/${app._id}`}
                          className="text-xs font-semibold text-[#2563EB] hover:underline"
                        >
                          Open
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-4 text-sm text-[#64748B]">
              No applications received yet. Publish a verified listing to attract candidates!
            </p>
          )}
        </div>

        <div className="card p-6">
          <h2 className="font-display text-lg font-bold text-[#142D5E]">Quick Actions</h2>
          <div className="mt-4 space-y-2.5">
            <Link to="/recruiter/jobs/create" className="btn-primary w-full justify-start">
              <PlusCircle className="h-4 w-4" /> Post Job or Internship
            </Link>
            <Link to="/recruiter/jobs" className="btn-secondary w-full justify-start">
              <Briefcase className="h-4 w-4 text-[#2563EB]" /> Manage Job Listings
            </Link>
            <Link to="/recruiter/interviews" className="btn-secondary w-full justify-start">
              <Calendar className="h-4 w-4 text-[#2563EB]" /> Interview Schedule
            </Link>
            <Link to="/recruiter/company" className="btn-secondary w-full justify-start">
              <Building2 className="h-4 w-4 text-[#2563EB]" /> Company Profile
            </Link>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default RecruiterDashboardPage;
