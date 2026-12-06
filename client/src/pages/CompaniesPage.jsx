import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Building2, MapPin, Briefcase } from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import CompanyLogo from '../components/CompanyLogo';
import { VerifiedBadge } from '../components/Badges';
import { EmptyState, Pagination, SkeletonCard } from '../components/CommonUI';
import api, { getApiErrorMessage } from '../services/api';
import toast from 'react-hot-toast';

export function CompaniesPage() {
  const [keyword, setKeyword] = useState('');
  const [page, setPage] = useState(1);
  const [companies, setCompanies] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await api.get('/companies', {
          params: { keyword, verifiedOnly: 'true', page, limit: 12 },
        });
        if (!active) return;
        setCompanies(res.data?.data?.companies || []);
        setPagination(res.data?.data?.pagination || { total: 0, page: 1, totalPages: 1 });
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
  }, [keyword, page]);

  return (
    <PublicLayout>
      <section className="border-b border-slate-200 bg-white py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-2xl font-bold text-[#142D5E] sm:text-3xl">
            Verified Companies
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Explore employers verified by CareerBridge administrators and view their open roles.
          </p>

          <div className="relative mt-5 max-w-lg">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-[#64748B]" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => {
                setPage(1);
                setKeyword(e.target.value);
              }}
              placeholder="Search by company name, industry, or city..."
              className="input-field pl-10"
            />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <SkeletonCard key={idx} />
            ))}
          </div>
        ) : companies.length === 0 ? (
          <EmptyState
            icon={Building2}
            title="No verified companies found"
            description="Try adjusting your search query."
          />
        ) : (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {companies.map((company) => (
                <Link
                  key={company._id}
                  to={`/companies/${company._id}`}
                  className="card flex flex-col justify-between p-6 transition-shadow hover:shadow-elevated"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <CompanyLogo company={company} size="md" />
                      <VerifiedBadge status={company.verificationStatus} />
                    </div>
                    <h2 className="mt-4 font-display text-lg font-bold text-[#142D5E]">
                      {company.companyName}
                    </h2>
                    <p className="text-xs font-semibold text-[#2563EB]">{company.industry}</p>
                    <p className="mt-2 line-clamp-3 text-sm text-[#64748B]">
                      {company.description}
                    </p>
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-[#64748B]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" /> {company.location}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#142D5E]">
                      <Briefcase className="h-3.5 w-3.5 text-[#2563EB]" />
                      {company.activeJobsCount || 0} openings
                    </span>
                  </div>
                </Link>
              ))}
            </div>
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              onPageChange={setPage}
            />
          </>
        )}
      </div>
    </PublicLayout>
  );
}

export default CompaniesPage;
