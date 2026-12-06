import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Video, MapPin, ArrowRight } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { EmptyState } from '../../components/CommonUI';
import api, { getApiErrorMessage } from '../../services/api';
import toast from 'react-hot-toast';

export function RecruiterInterviewsPage() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await api.get('/applications/recruiter', {
          params: { status: 'Interview Scheduled', limit: 50 },
        });
        if (active) setInterviews(res.data?.data?.applications || []);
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

  return (
    <DashboardLayout
      title="Interview Management"
      subtitle="All upcoming interviews scheduled for your openings."
    >
      {loading ? (
        <div className="space-y-3">
          <div className="card h-24 animate-pulse bg-slate-100" />
          <div className="card h-24 animate-pulse bg-slate-100" />
        </div>
      ) : interviews.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No interviews scheduled"
          description="Open an applicant’s review page to schedule an online or offline interview."
          action={
            <Link to="/recruiter/applicants" className="btn-primary">
              View Applicants
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {interviews.map((app) => (
            <div key={app._id} className="card p-5 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-base font-bold text-[#142D5E]">
                    {app.candidateId?.name}
                  </h2>
                  <p className="text-xs font-medium text-[#2563EB]">{app.jobId?.title}</p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-purple-50 px-2.5 py-1 text-xs font-semibold text-purple-700">
                  {app.interviewDetails?.mode === 'Online' ? (
                    <Video className="h-3.5 w-3.5" />
                  ) : (
                    <MapPin className="h-3.5 w-3.5" />
                  )}
                  {app.interviewDetails?.mode}
                </span>
              </div>

              <div className="rounded-xl bg-[#F5F7FB] p-3 text-xs space-y-1">
                <p className="font-semibold text-[#172033]">
                  <Calendar className="mr-1.5 inline h-3.5 w-3.5 text-[#2563EB]" />
                  {app.interviewDetails?.date} at {app.interviewDetails?.time}
                </p>
                <p className="break-all text-[#64748B]">
                  {app.interviewDetails?.meetingLinkOrLocation}
                </p>
              </div>

              <div className="flex justify-end">
                <Link
                  to={`/recruiter/applicants/${app._id}`}
                  className="btn-secondary py-1.5 text-xs"
                >
                  Manage Interview <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}

export default RecruiterInterviewsPage;
