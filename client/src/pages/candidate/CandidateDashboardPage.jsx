import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Clock,
  CheckCircle2,
  Calendar,
  Bookmark,
  Bell,
  ArrowRight,
  MapPin,
  Video,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import CareerReadinessMeter from '../../components/CareerReadinessMeter';
import JobCard from '../../components/JobCard';
import { StatusBadge } from '../../components/Badges';
import api, { getApiErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { formatDate } from '../../utils/formatters';
import toast from 'react-hot-toast';

export function CandidateDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await api.get('/candidates/dashboard');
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
      <DashboardLayout title="Candidate Dashboard" subtitle="Loading your career overview...">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="card h-28 animate-pulse bg-slate-100" />
          ))}
        </div>
      </DashboardLayout>
    );
  }

  const stats = data?.stats || {};
  const statCards = [
    { label: 'Total Applications', value: stats.totalApplications ?? 0, icon: Briefcase, color: 'text-[#2563EB] bg-[#EFF6FF]' },
    { label: 'Under Review', value: stats.underReview ?? 0, icon: Clock, color: 'text-amber-600 bg-amber-50' },
    { label: 'Shortlisted', value: stats.shortlisted ?? 0, icon: CheckCircle2, color: 'text-indigo-600 bg-indigo-50' },
    { label: 'Interviews Scheduled', value: stats.interviewsScheduled ?? 0, icon: Calendar, color: 'text-purple-600 bg-purple-50' },
    { label: 'Saved Jobs', value: stats.savedJobs ?? 0, icon: Bookmark, color: 'text-[#16A34A] bg-emerald-50' },
  ];

  return (
    <DashboardLayout
      title={`Welcome back, ${user?.name?.split(' ')[0] || 'Candidate'}`}
      subtitle="Track your readiness, live applications, interviews, and matched opportunities."
    >
      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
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

      {/* Career Readiness & Upcoming Interviews */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <CareerReadinessMeter readiness={data?.careerReadiness} />
        </div>

        <div className="space-y-6">
          {/* Upcoming Interviews */}
          <div className="card p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-[#142D5E]">
                Upcoming Interviews
              </h2>
              <Link to="/candidate/applications" className="text-xs font-semibold text-[#2563EB] hover:underline">
                View all
              </Link>
            </div>
            <div className="mt-4 space-y-3">
              {data?.upcomingInterviews?.length > 0 ? (
                data.upcomingInterviews.map((app) => (
                  <Link
                    key={app._id}
                    to={`/candidate/applications/${app._id}`}
                    className="block rounded-xl border border-purple-200/80 bg-purple-50/50 p-3.5 transition-colors hover:bg-purple-50"
                  >
                    <p className="text-sm font-bold text-[#142D5E]">{app.jobId?.title}</p>
                    <p className="text-xs font-medium text-[#64748B]">
                      {app.jobId?.companyId?.companyName}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-purple-900">
                      <span className="inline-flex items-center gap-1 font-semibold">
                        <Calendar className="h-3.5 w-3.5" />
                        {app.interviewDetails?.date} • {app.interviewDetails?.time}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        {app.interviewDetails?.mode === 'Online' ? (
                          <Video className="h-3.5 w-3.5" />
                        ) : (
                          <MapPin className="h-3.5 w-3.5" />
                        )}
                        {app.interviewDetails?.mode}
                      </span>
                    </div>
                  </Link>
                ))
              ) : (
                <p className="text-xs text-[#64748B]">
                  No interviews scheduled yet. Keep applying to matched roles!
                </p>
              )}
            </div>
          </div>

          {/* Recent Notifications */}
          <div className="card p-5">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-display text-base font-bold text-[#142D5E]">
                <Bell className="h-4 w-4 text-[#2563EB]" /> Recent Notifications
              </h2>
              <Link to="/candidate/notifications" className="text-xs font-semibold text-[#2563EB] hover:underline">
                See all
              </Link>
            </div>
            <div className="mt-3 space-y-2.5">
              {data?.recentNotifications?.length > 0 ? (
                data.recentNotifications.map((n) => (
                  <div
                    key={n._id}
                    className={`rounded-xl border p-3 text-xs ${
                      n.readAt ? 'border-slate-100 bg-white' : 'border-blue-100 bg-[#EFF6FF]/60'
                    }`}
                  >
                    <p className="font-semibold text-[#142D5E]">{n.title}</p>
                    <p className="mt-0.5 text-[#64748B]">{n.message}</p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-[#64748B]">You have no notifications yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Applications */}
      <div className="card mt-6 p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#142D5E]">Recent Applications</h2>
          <Link
            to="/candidate/applications"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
          >
            Track all <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {data?.recentApplications?.length > 0 ? (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs uppercase text-[#64748B]">
                  <th className="py-2.5 pr-4">Role</th>
                  <th className="py-2.5 pr-4">Company</th>
                  <th className="py-2.5 pr-4">Applied</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.recentApplications.map((app) => (
                  <tr key={app._id}>
                    <td className="py-3 pr-4 font-semibold text-[#142D5E]">{app.jobId?.title}</td>
                    <td className="py-3 pr-4 text-[#64748B]">
                      {app.jobId?.companyId?.companyName}
                    </td>
                    <td className="py-3 pr-4 text-xs text-[#64748B]">
                      {formatDate(app.appliedAt)}
                    </td>
                    <td className="py-3 pr-4">
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="py-3 text-right">
                      <Link
                        to={`/candidate/applications/${app._id}`}
                        className="text-xs font-semibold text-[#2563EB] hover:underline"
                      >
                        View Timeline
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-3 text-sm text-[#64748B]">
            You haven’t applied to any openings yet.{' '}
            <Link to="/jobs" className="font-semibold text-[#2563EB] hover:underline">
              Explore open roles →
            </Link>
          </p>
        )}
      </div>

      {/* Recommended Opportunities */}
      {data?.recommendedJobs?.length > 0 && (
        <div className="mt-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-[#142D5E]">
                Recommended Based on Your Skills
              </h2>
              <p className="text-xs text-[#64748B]">
                Sorted using our transparent rule-based skill match percentage.
              </p>
            </div>
            <Link to="/jobs" className="text-xs font-semibold text-[#2563EB] hover:underline">
              Browse all jobs
            </Link>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {data.recommendedJobs.map((job) => (
              <JobCard key={job._id} job={job} showSave={false} />
            ))}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

export default CandidateDashboardPage;
