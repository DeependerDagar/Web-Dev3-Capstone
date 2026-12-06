import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ShieldAlert, FileQuestion, Lock, Mail, UserCheck, Building2 } from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import Logo from '../components/Logo';
import api, { getApiErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getDashboardPathByRole } from '../utils/formatters';
import toast from 'react-hot-toast';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm();

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      const data = await login(values);
      toast.success(`Welcome back, ${data.user.name}!`);
      navigate(getDashboardPathByRole(data.user.role), { replace: true });
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Invalid credentials'));
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (email, password) => {
    setValue('email', email);
    setValue('password', password);
  };

  return (
    <PublicLayout>
      <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-14">
        <div className="card p-7 sm:p-8">
          <div className="mb-6 flex flex-col items-center text-center">
            <Logo size="md" showTagline={false} to="" />
            <h1 className="mt-4 font-display text-2xl font-bold text-[#142D5E]">
              Sign In to CareerBridge
            </h1>
            <p className="mt-1 text-sm text-[#64748B]">
              Access your candidate, recruiter, or admin dashboard.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="label-text">Email Address</label>
              <input
                type="email"
                {...register('email', { required: 'Email is required' })}
                placeholder="you@example.com"
                className="input-field"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="label-text">Password</label>
                <Link to="/forgot-password" className="text-xs font-semibold text-[#2563EB] hover:underline">
                  Forgot password?
                </Link>
              </div>
              <input
                type="password"
                {...register('password', { required: 'Password is required' })}
                placeholder="Enter your password"
                className="input-field"
              />
              {errors.password && (
                <p className="mt-1 text-xs text-rose-600">{errors.password.message}</p>
              )}
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          {/* Local Demo Account Quick-Fill Helper */}
          <div className="mt-6 rounded-xl border border-slate-200 bg-[#F5F7FB] p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              Seeded Demo Accounts (Development)
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => fillDemo('aarav.sharma@student.edu', 'Student@123')}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#142D5E] hover:border-[#2563EB]"
              >
                Candidate Demo
              </button>
              <button
                type="button"
                onClick={() => fillDemo('recruiter@novapulse.dev', 'Recruiter@123')}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#142D5E] hover:border-[#2563EB]"
              >
                Recruiter Demo
              </button>
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-[#64748B]">
            New to CareerBridge?{' '}
            <Link to="/register" className="font-semibold text-[#2563EB] hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </PublicLayout>
  );
}

export function RegisterPage() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState('Candidate');
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      await registerUser({ ...values, role });
      toast.success('Account created successfully!');
      navigate(role === 'Recruiter' ? '/recruiter/company' : '/candidate/dashboard', {
        replace: true,
      });
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicLayout>
      <div className="mx-auto flex max-w-lg flex-col justify-center px-4 py-12">
        <div className="card p-7 sm:p-8">
          <div className="mb-6 text-center">
            <h1 className="font-display text-2xl font-bold text-[#142D5E]">
              Create Your CareerBridge Account
            </h1>
            <p className="mt-1 text-sm text-[#64748B]">
              Choose your role to get started as a student/candidate or employer.
            </p>
          </div>

          {/* Role Selector */}
          <div className="mb-5 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setRole('Candidate')}
              className={`flex flex-col items-center gap-1.5 rounded-2xl border-2 p-4 text-center transition-colors ${
                role === 'Candidate'
                  ? 'border-[#2563EB] bg-[#EFF6FF] text-[#142D5E]'
                  : 'border-slate-200 bg-white text-[#64748B] hover:border-slate-300'
              }`}
            >
              <UserCheck className="h-5 w-5 text-[#2563EB]" />
              <span className="text-sm font-bold">Candidate / Student</span>
              <span className="text-[11px]">Apply to jobs & internships</span>
            </button>

            <button
              type="button"
              onClick={() => setRole('Recruiter')}
              className={`flex flex-col items-center gap-1.5 rounded-2xl border-2 p-4 text-center transition-colors ${
                role === 'Recruiter'
                  ? 'border-[#2563EB] bg-[#EFF6FF] text-[#142D5E]'
                  : 'border-slate-200 bg-white text-[#64748B] hover:border-slate-300'
              }`}
            >
              <Building2 className="h-5 w-5 text-[#2563EB]" />
              <span className="text-sm font-bold">Employer / Recruiter</span>
              <span className="text-[11px]">Post roles & hire talent</span>
            </button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="label-text">Full Name</label>
              <input
                type="text"
                {...register('name', {
                  required: 'Full name is required',
                  minLength: { value: 2, message: 'At least 2 characters' },
                })}
                placeholder="e.g. Aarav Sharma"
                className="input-field"
              />
              {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>}
            </div>

            <div>
              <label className="label-text">Email Address</label>
              <input
                type="email"
                {...register('email', { required: 'Valid email is required' })}
                placeholder="you@example.com"
                className="input-field"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="label-text">Password</label>
              <input
                type="password"
                {...register('password', {
                  required: 'Password is required',
                  minLength: { value: 8, message: 'Minimum 8 characters' },
                  pattern: {
                    value: /^(?=.*[A-Za-z])(?=.*\d).+$/,
                    message: 'Include at least 1 letter and 1 number',
                  },
                })}
                placeholder="Min 8 chars, letters + numbers"
                className="input-field"
              />
              {errors.password && (
                <p className="mt-1 text-xs text-rose-600">{errors.password.message}</p>
              )}
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
              {submitting ? 'Creating Account...' : `Register as ${role}`}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#64748B]">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-[#2563EB] hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </PublicLayout>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [devToken, setDevToken] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/forgot-password', { email });
      toast.success(res.data?.message);
      if (res.data?.devResetToken) {
        setDevToken(res.data.devResetToken);
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-md px-4 py-14">
        <div className="card p-7">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
            <Mail className="h-5 w-5" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-[#142D5E]">Forgot Password</h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Enter your account email to generate a secure password reset token.
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="label-text">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-field"
              />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Sending...' : 'Request Reset Link'}
            </button>
          </form>

          {devToken && (
            <div className="mt-5 rounded-xl border border-blue-200 bg-blue-50 p-4 text-xs text-[#142D5E]">
              <p className="font-bold">Development Mode Reset Token:</p>
              <p className="mt-1 break-all font-mono">{devToken}</p>
              <Link
                to={`/reset-password/${devToken}`}
                className="mt-2 inline-block font-semibold text-[#2563EB] hover:underline"
              >
                Continue to Reset Password →
              </Link>
            </div>
          )}

          <p className="mt-5 text-center text-sm">
            <Link to="/login" className="font-semibold text-[#2563EB] hover:underline">
              Back to Login
            </Link>
          </p>
        </div>
      </div>
    </PublicLayout>
  );
}

export function ResetPasswordPage() {
  const { token: paramToken } = useParams();
  const navigate = useNavigate();
  const [token, setToken] = useState(paramToken || '');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/reset-password', { token, newPassword });
      toast.success(res.data?.message);
      navigate('/login');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-md px-4 py-14">
        <div className="card p-7">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2563EB]">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-[#142D5E]">Reset Password</h1>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="label-text">Reset Token</label>
              <input
                type="text"
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
                className="input-field font-mono text-xs"
              />
            </div>
            <div>
              <label className="label-text">New Password</label>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 8 chars, letters + numbers"
                className="input-field"
              />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>
    </PublicLayout>
  );
}

export function AccessDeniedPage() {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <ShieldAlert className="h-8 w-8" />
        </div>
        <h1 className="mt-5 font-display text-3xl font-bold text-[#142D5E]">Access Denied</h1>
        <p className="mt-2 text-sm text-[#64748B]">
          Your current account role does not have permission to access this page.
        </p>
        <Link to="/" className="btn-primary mt-6">
          Return Home
        </Link>
      </div>
    </PublicLayout>
  );
}

export function NotFoundPage() {
  return (
    <PublicLayout>
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#2563EB]">
          <FileQuestion className="h-8 w-8" />
        </div>
        <h1 className="mt-5 font-display text-3xl font-bold text-[#142D5E]">404 — Page Not Found</h1>
        <p className="mt-2 text-sm text-[#64748B]">
          The page you are looking for does not exist or may have moved.
        </p>
        <Link to="/" className="btn-primary mt-6">
          Back to CareerBridge Home
        </Link>
      </div>
    </PublicLayout>
  );
}
