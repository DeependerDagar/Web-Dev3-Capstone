import { useEffect, useState, useCallback } from 'react';
import { CheckCircle2, XCircle, Building2, ExternalLink } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import CompanyLogo from '../../components/CompanyLogo';
import { VerifiedBadge } from '../../components/Badges';
import { EmptyState, Pagination } from '../../components/CommonUI';
import api, { getApiErrorMessage } from '../../services/api';
import toast from 'react-hot-toast';

export function AdminCompaniesPage() {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [companies, setCompanies] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [notesMap, setNotesMap] = useState({});
  const [processingId, setProcessingId] = useState(null);

  const loadCompanies = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/companies', { params: { status, page, limit: 15 } });
      setCompanies(res.data?.data?.companies || []);
      setPagination(res.data?.data?.pagination || { page: 1, totalPages: 1 });
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [status, page]);

  useEffect(() => {
    loadCompanies();
  }, [loadCompanies]);

  const handleVerification = async (companyId, verificationStatus) => {
    setProcessingId(companyId);
    try {
      await api.patch(`/admin/companies/${companyId}/verification`, {
        verificationStatus,
        verificationNotes: notesMap[companyId] || '',
      });
      toast.success(`Company marked as ${verificationStatus}`);
      setCompanies((prev) =>
        prev.map((c) =>
          c._id === companyId
            ? { ...c, verificationStatus, verificationNotes: notesMap[companyId] || '' }
            : c
        )
      );
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <DashboardLayout
      title="Company Verification"
      subtitle="Approve legitimate employers so they can publish jobs, or reject incomplete requests."
    >
      <div className="mb-5 flex flex-wrap gap-2">
        {['', 'Pending', 'Verified', 'Rejected'].map((st) => (
          <button
            key={st || 'All'}
            type="button"
            onClick={() => {
              setPage(1);
              setStatus(st);
            }}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold ${
              status === st
                ? 'bg-[#142D5E] text-white'
                : 'border border-slate-200 bg-white text-[#64748B]'
            }`}
          >
            {st || 'All Companies'}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="card h-32 animate-pulse bg-slate-100" />
          ))}
        </div>
      ) : companies.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No companies in this filter"
          description="Try switching the verification filter above."
        />
      ) : (
        <div className="space-y-4">
          {companies.map((c) => (
            <div key={c._id} className="card p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <CompanyLogo company={c} size="md" />
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="font-display text-lg font-bold text-[#142D5E]">
                        {c.companyName}
                      </h2>
                      <VerifiedBadge status={c.verificationStatus} />
                    </div>
                    <p className="text-xs text-[#64748B]">
                      {c.industry} • {c.location} • Size: {c.companySize}
                    </p>
                    <p className="mt-1 text-xs text-[#64748B]">
                      Owner: <strong className="text-[#172033]">{c.ownerId?.name}</strong> (
                      {c.ownerId?.email})
                    </p>
                  </div>
                </div>

                {c.website && (
                  <a
                    href={c.website}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-secondary py-1.5 text-xs"
                  >
                    Website <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>

              <p className="mt-3 text-sm text-[#172033]">{c.description}</p>

              <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
                <input
                  type="text"
                  value={notesMap[c._id] ?? c.verificationNotes ?? ''}
                  onChange={(e) => setNotesMap({ ...notesMap, [c._id]: e.target.value })}
                  placeholder="Optional admin verification notes..."
                  className="input-field max-w-md py-2 text-xs"
                />
                <button
                  type="button"
                  disabled={processingId === c._id}
                  onClick={() => handleVerification(c._id, 'Verified')}
                  className="btn-primary bg-[#16A34A] hover:bg-emerald-700 py-2 text-xs"
                >
                  <CheckCircle2 className="h-4 w-4" /> Approve & Verify
                </button>
                <button
                  type="button"
                  disabled={processingId === c._id}
                  onClick={() => handleVerification(c._id, 'Rejected')}
                  className="btn-danger py-2 text-xs"
                >
                  <XCircle className="h-4 w-4" /> Reject
                </button>
              </div>
            </div>
          ))}

          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={setPage}
          />
        </div>
      )}
    </DashboardLayout>
  );
}

export default AdminCompaniesPage;
