import { useState } from 'react';
import { User, Lock } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import api, { getApiErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export function AccountSettingsPage() {
  const { user, refreshMe } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [savingAccount, setSavingAccount] = useState(false);

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingPassword, setSavingPassword] = useState(false);

  const handleAccountSubmit = async (e) => {
    e.preventDefault();
    setSavingAccount(true);
    try {
      await api.put('/users/account', { name });
      await refreshMe();
      toast.success('Account details updated.');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSavingAccount(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error('New password and confirmation do not match.');
      return;
    }
    setSavingPassword(true);
    try {
      await api.patch('/users/password', {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      toast.success('Password changed successfully.');
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <DashboardLayout
      title="Account Settings"
      subtitle="Manage your display name, role information, and account password."
    >
      <div className="grid gap-6 max-w-4xl lg:grid-cols-2">
        <div className="card p-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#142D5E]">
            <User className="h-5 w-5 text-[#2563EB]" /> Account Information
          </h2>
          <form onSubmit={handleAccountSubmit} className="mt-4 space-y-4">
            <div>
              <label className="label-text">Full Name</label>
              <input
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Email Address</label>
              <input type="email" disabled value={user?.email || ''} className="input-field bg-slate-50 text-[#64748B]" />
            </div>
            <div>
              <label className="label-text">Role</label>
              <input type="text" disabled value={user?.role || ''} className="input-field bg-slate-50 text-[#64748B]" />
            </div>
            <button type="submit" disabled={savingAccount} className="btn-primary">
              {savingAccount ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>

        <div className="card p-6">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#142D5E]">
            <Lock className="h-5 w-5 text-[#2563EB]" /> Change Password
          </h2>
          <form onSubmit={handlePasswordSubmit} className="mt-4 space-y-4">
            <div>
              <label className="label-text">Current Password</label>
              <input
                type="password"
                required
                value={passwords.currentPassword}
                onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">New Password</label>
              <input
                type="password"
                required
                minLength={8}
                value={passwords.newPassword}
                onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                placeholder="Min 8 chars, letters + numbers"
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Confirm New Password</label>
              <input
                type="password"
                required
                value={passwords.confirmPassword}
                onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                className="input-field"
              />
            </div>
            <button type="submit" disabled={savingPassword} className="btn-navy">
              {savingPassword ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}

export default AccountSettingsPage;
