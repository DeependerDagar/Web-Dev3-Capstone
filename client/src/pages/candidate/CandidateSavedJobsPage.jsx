import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import JobCard from '../../components/JobCard';
import { EmptyState } from '../../components/CommonUI';
import api, { getApiErrorMessage } from '../../services/api';
import toast from 'react-hot-toast';

export function CandidateSavedJobsPage() {
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await api.get('/saved-jobs');
        if (active) setSavedJobs(res.data?.data?.savedJobs || []);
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

  const handleRemoveSaved = async (jobId) => {
    setSavingId(jobId);
    try {
      await api.delete(`/saved-jobs/${jobId}`);
      setSavedJobs((prev) => prev.filter((item) => item.job._id !== jobId));
      toast.success('Removed from saved jobs');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSavingId(null);
    }
  };

  return (
    <DashboardLayout
      title="Saved Jobs"
      subtitle="Bookmarked opportunities you want to revisit or apply to later."
    >
      {loading ? (
        <div className="grid gap-5 md:grid-cols-2">
          <div className="card h-52 animate-pulse bg-slate-100" />
          <div className="card h-52 animate-pulse bg-slate-100" />
        </div>
      ) : savedJobs.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No saved jobs yet"
          description="Bookmark interesting jobs or internships while browsing to compare them here."
          action={
            <Link to="/jobs" className="btn-primary">
              Explore Opportunities
            </Link>
          }
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {savedJobs.map((entry) => (
            <JobCard
              key={entry._id}
              job={entry.job}
              onToggleSave={handleRemoveSaved}
              savingId={savingId}
              showSave
            />
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}

export default CandidateSavedJobsPage;
