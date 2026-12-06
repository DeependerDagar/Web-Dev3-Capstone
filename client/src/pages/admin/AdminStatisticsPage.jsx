import { useEffect, useState } from 'react';
import { BarChart3 } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import api, { getApiErrorMessage } from '../../services/api';
import toast from 'react-hot-toast';

export function AdminStatisticsPage() {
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
      <DashboardLayout title="Platform Statistics">
        <div className="card h-64 animate-pulse bg-slate-100" />
      </DashboardLayout>
    );
  }

  const stats = data?.stats || {};
  const byStatus = data?.analytics?.applicationsByStatus || [];
  const byType = data?.analytics?.jobsByType || [];
  const totalApps = Math.max(1, stats.totalApplications || 1);
  const totalOpps = Math.max(1, stats.totalOpportunities || 1);

  return (
    <DashboardLayout
      title="Platform Statistics"
      subtitle="Live MongoDB aggregation analytics across users, jobs, and application stages."
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#142D5E]">
            <BarChart3 className="h-5 w-5 text-[#2563EB]" /> Applications by Pipeline Stage
          </h2>
          <p className="mt-1 text-xs text-[#64748B]">
            Total applications recorded: {stats.totalApplications ?? 0}
          </p>

          <div className="mt-5 space-y-4">
            {byStatus.length > 0 ? (
              byStatus.map((row) => {
                const pct = Math.round((row.count / totalApps) * 100);
                return (
                  <div key={row._id}>
                    <div className="mb-1 flex justify-between text-xs font-semibold">
                      <span className="text-[#142D5E]">{row._id}</span>
                      <span className="text-[#64748B]">
                        {row.count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-[#2563EB]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-sm text-[#64748B]">No application records yet.</p>
            )}
          </div>
        </div>

        <div className="card p-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#142D5E]">
            <BarChart3 className="h-5 w-5 text-[#16A34A]" /> Listings by Opportunity Type
          </h2>
          <p className="mt-1 text-xs text-[#64748B]">
            Total opportunities: {stats.totalOpportunities ?? 0} ({stats.activeListings ?? 0} active)
          </p>

          <div className="mt-5 space-y-4">
            {byType.length > 0 ? (
              byType.map((row) => {
                const pct = Math.round((row.count / totalOpps) * 100);
                return (
                  <div key={row._id}>
                    <div className="mb-1 flex justify-between text-xs font-semibold">
                      <span className="text-[#142D5E]">{row._id}</span>
                      <span className="text-[#64748B]">
                        {row.count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-[#16A34A]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-sm text-[#64748B]">No job records yet.</p>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default AdminStatisticsPage;
