import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ExternalLink, MapPin, Users, Building2, Briefcase } from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import CompanyLogo from '../components/CompanyLogo';
import { VerifiedBadge } from '../components/Badges';
import JobCard from '../components/JobCard';
import { EmptyState } from '../components/CommonUI';
import api, { getApiErrorMessage } from '../services/api';
import toast from 'react-hot-toast';

export function CompanyProfilePage() {
  const { id } = useParams();
  const [company, setCompany] = useState(null);
  const [openJobs, setOpenJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await api.get(`/companies/${id}`);
        if (!active) return;
        setCompany(res.data?.data?.company || null);
        setOpenJobs(res.data?.data?.openJobs || []);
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
  }, [id]);

  if (loading) {
    return (
      <PublicLayout>
        <div className="mx-auto max-w-5xl px-4 py-12">
          <div className="card animate-pulse space-y-4 p-8">
            <div className="h-8 w-1/2 rounded bg-slate-200" />
            <div className="h-24 w-full rounded bg-slate-200" />
          </div>
        </div>
      </PublicLayout>
    );
  }

  if (!company) {
    return (
      <PublicLayout>
        <div className="mx-auto max-w-3xl px-4 py-16 text-center">
          <h1 className="font-display text-2xl font-bold text-[#142D5E]">Company Not Found</h1>
          <Link to="/companies" className="btn-primary mt-5">
            Back to Companies
          </Link>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          to="/companies"
          className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-[#64748B] hover:text-[#142D5E]"
        >
          <ArrowLeft className="h-4 w-4" /> All Companies
        </Link>

        <div className="card p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <CompanyLogo company={company} size="lg" />
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="font-display text-2xl font-bold text-[#142D5E]">
                    {company.companyName}
                  </h1>
                  <VerifiedBadge status={company.verificationStatus} />
                </div>
                <div className="mt-2 flex flex-wrap gap-4 text-sm text-[#64748B]">
                  <span className="inline-flex items-center gap-1.5">
                    <Building2 className="h-4 w-4 text-[#2563EB]" /> {company.industry}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-[#2563EB]" /> {company.location}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="h-4 w-4 text-[#2563EB]" /> {company.companySize} employees
                  </span>
                </div>
              </div>
            </div>

            {company.website && (
              <a
                href={company.website}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary text-xs"
              >
                Visit Website <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>

          <div className="mt-6 border-t border-slate-100 pt-6">
            <h2 className="font-display text-base font-bold text-[#142D5E]">About the Company</h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#172033]">
              {company.description}
            </p>
          </div>
        </div>

        <div className="mt-8">
          <h2 className="font-display text-xl font-bold text-[#142D5E]">
            Open Opportunities ({openJobs.length})
          </h2>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            {openJobs.length > 0 ? (
              openJobs.map((job) => <JobCard key={job._id} job={job} showSave={false} />)
            ) : (
              <div className="col-span-full">
                <EmptyState
                  icon={Briefcase}
                  title="No active openings right now"
                  description="Check back later or browse opportunities from other verified employers."
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}

export default CompanyProfilePage;
