import { useEffect, useState } from 'react';
import { Building2, Upload, Save, RefreshCw } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import CompanyLogo from '../../components/CompanyLogo';
import { VerifiedBadge } from '../../components/Badges';
import api, { getApiErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export function RecruiterCompanyPage() {
  const { refreshMe } = useAuth();
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  const [form, setForm] = useState({
    companyName: '',
    description: '',
    website: '',
    location: '',
    industry: '',
    companySize: '11-50',
  });

  const loadCompany = async () => {
    try {
      const res = await api.get('/companies/my/profile');
      const comp = res.data?.data?.company || null;
      setCompany(comp);
      if (comp) {
        setForm({
          companyName: comp.companyName || '',
          description: comp.description || '',
          website: comp.website || '',
          location: comp.location || '',
          industry: comp.industry || '',
          companySize: comp.companySize || '11-50',
        });
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCompany();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (company) {
        await api.put('/companies/my/profile', form);
        toast.success('Company profile updated!');
      } else {
        await api.post('/companies', form);
        toast.success('Company profile created and submitted for verification!');
      }
      await refreshMe();
      await loadCompany();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleResubmitVerification = async () => {
    setSaving(true);
    try {
      await api.put('/companies/my/profile', { ...form, submitForVerification: true });
      toast.success('Resubmitted for Admin verification!');
      await loadCompany();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    try {
      const fd = new FormData();
      fd.append('logo', file);
      await api.post('/companies/my/logo', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Company logo updated!');
      await loadCompany();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setUploadingLogo(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Company Profile">
        <div className="card h-64 animate-pulse bg-slate-100" />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title="Company Profile & Verification"
      subtitle="Manage your employer brand, logo, and Admin verification status."
    >
      <div className="grid gap-6 max-w-4xl lg:grid-cols-3">
        {company && (
          <div className="card p-6 lg:col-span-1 h-fit space-y-4">
            <div className="flex items-center gap-3">
              <CompanyLogo company={company} size="lg" />
              <div>
                <h2 className="font-display text-base font-bold text-[#142D5E]">
                  {company.companyName}
                </h2>
                <div className="mt-1">
                  <VerifiedBadge status={company.verificationStatus} />
                </div>
              </div>
            </div>

            {company.verificationNotes && (
              <div className="rounded-xl bg-slate-50 p-3 text-xs text-[#64748B]">
                <strong className="text-[#142D5E]">Admin Notes:</strong> {company.verificationNotes}
              </div>
            )}

            <label className="btn-secondary w-full cursor-pointer text-xs">
              <Upload className="h-3.5 w-3.5" />
              {uploadingLogo ? 'Uploading...' : 'Upload Logo (PNG/JPG)'}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleLogoUpload}
                className="hidden"
              />
            </label>

            {['Unverified', 'Rejected'].includes(company.verificationStatus) && (
              <button
                type="button"
                onClick={handleResubmitVerification}
                disabled={saving}
                className="btn-primary w-full text-xs"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Resubmit for Verification
              </button>
            )}
          </div>
        )}

        <div className={`card p-6 ${company ? 'lg:col-span-2' : 'lg:col-span-3'}`}>
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#142D5E]">
            <Building2 className="h-5 w-5 text-[#2563EB]" />
            {company ? 'Edit Company Details' : 'Create Company Profile'}
          </h2>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label-text">Company Name *</label>
                <input
                  type="text"
                  required
                  value={form.companyName}
                  onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                  placeholder="e.g. NovaPulse Technologies"
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Industry *</label>
                <input
                  type="text"
                  required
                  value={form.industry}
                  onChange={(e) => setForm({ ...form, industry: e.target.value })}
                  placeholder="e.g. Software Engineering"
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Headquarters Location *</label>
                <input
                  type="text"
                  required
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="e.g. Bengaluru, Karnataka"
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Company Size</label>
                <select
                  value={form.companySize}
                  onChange={(e) => setForm({ ...form, companySize: e.target.value })}
                  className="input-field"
                >
                  <option value="1-10">1-10 employees</option>
                  <option value="11-50">11-50 employees</option>
                  <option value="51-200">51-200 employees</option>
                  <option value="201-500">201-500 employees</option>
                  <option value="500+">500+ employees</option>
                </select>
              </div>
            </div>

            <div>
              <label className="label-text">Website URL</label>
              <input
                type="url"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
                placeholder="https://company.example.com"
                className="input-field"
              />
            </div>

            <div>
              <label className="label-text">Company Description *</label>
              <textarea
                rows={4}
                required
                minLength={10}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe your company mission, products, and work culture..."
                className="input-field"
              />
            </div>

            <button type="submit" disabled={saving} className="btn-primary">
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : company ? 'Update Company Profile' : 'Create & Request Verification'}
            </button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default RecruiterCompanyPage;
