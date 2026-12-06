import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  User,
  FileText,
  Briefcase,
  Bookmark,
  Bell,
  Settings,
  Building2,
  PlusCircle,
  Users,
  Calendar,
  ShieldCheck,
  Flag,
  BarChart3,
  LogOut,
  Menu,
  X,
  Search,
} from 'lucide-react';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';

const ROLE_MENUS = {
  Candidate: [
    { label: 'Overview', to: '/candidate/dashboard', icon: LayoutDashboard },
    { label: 'My Profile', to: '/candidate/profile', icon: User },
    { label: 'Resume Management', to: '/candidate/resume', icon: FileText },
    { label: 'My Applications', to: '/candidate/applications', icon: Briefcase },
    { label: 'Saved Jobs', to: '/candidate/saved-jobs', icon: Bookmark },
    { label: 'Notifications', to: '/candidate/notifications', icon: Bell },
    { label: 'Account Settings', to: '/candidate/settings', icon: Settings },
  ],
  Recruiter: [
    { label: 'Overview', to: '/recruiter/dashboard', icon: LayoutDashboard },
    { label: 'Company Profile', to: '/recruiter/company', icon: Building2 },
    { label: 'Post New Opening', to: '/recruiter/jobs/create', icon: PlusCircle },
    { label: 'Manage Jobs', to: '/recruiter/jobs', icon: Briefcase },
    { label: 'Applicants', to: '/recruiter/applicants', icon: Users },
    { label: 'Interviews', to: '/recruiter/interviews', icon: Calendar },
    { label: 'Notifications', to: '/recruiter/notifications', icon: Bell },
    { label: 'Settings', to: '/recruiter/settings', icon: Settings },
  ],
  Admin: [
    { label: 'Overview', to: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'User Management', to: '/admin/users', icon: Users },
    { label: 'Company Verification', to: '/admin/companies', icon: ShieldCheck },
    { label: 'Job Management', to: '/admin/jobs', icon: Briefcase },
    { label: 'Report Management', to: '/admin/reports', icon: Flag },
    { label: 'Platform Statistics', to: '/admin/statistics', icon: BarChart3 },
  ],
};

export function DashboardLayout({ children, title, subtitle }) {
  const { user, unreadNotifications, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const links = ROLE_MENUS[user?.role] || [];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen bg-[#F5F7FB]">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-[#142D5E]/40 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <Logo size="sm" showTagline={false} />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-slate-500 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-slate-100 px-5 py-3.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
            {user?.role} Portal
          </p>
          <p className="mt-0.5 truncate text-sm font-bold text-[#142D5E]">{user?.name}</p>
          <p className="truncate text-xs text-[#64748B]">{user?.email}</p>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {links.map((item) => {
            const Icon = item.icon;
            const showBadge = item.label === 'Notifications' && unreadNotifications > 0;

            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#EFF6FF] font-semibold text-[#2563EB]'
                      : 'text-[#172033] hover:bg-slate-50 hover:text-[#142D5E]'
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {showBadge && (
                  <span className="rounded-full bg-[#2563EB] px-2 py-0.5 text-[10px] font-bold text-white">
                    {unreadNotifications}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-slate-100 p-3">
          <Link
            to="/jobs"
            className="flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm font-medium text-[#64748B] hover:bg-slate-50 hover:text-[#142D5E]"
          >
            <Search className="h-4 w-4" /> Browse Public Jobs
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50"
          >
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 py-3.5 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-slate-200 p-2 text-[#142D5E] lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              {title && (
                <h1 className="font-display text-lg font-bold text-[#142D5E] sm:text-xl">
                  {title}
                </h1>
              )}
              {subtitle && <p className="text-xs text-[#64748B] sm:text-sm">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {user?.role !== 'Admin' && (
              <Link
                to={
                  user?.role === 'Recruiter'
                    ? '/recruiter/notifications'
                    : '/candidate/notifications'
                }
                aria-label="View notifications"
                className="relative rounded-xl border border-slate-200 p-2 text-[#142D5E] hover:bg-slate-50"
              >
                <Bell className="h-4 w-4" />
                {unreadNotifications > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#2563EB] px-1 text-[10px] font-bold text-white">
                    {unreadNotifications}
                  </span>
                )}
              </Link>
            )}
            <Link to="/" className="btn-secondary hidden py-2 text-xs sm:inline-flex">
              Public Site
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

export default DashboardLayout;
