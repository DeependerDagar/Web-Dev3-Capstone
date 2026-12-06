import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';

// Public & Auth Pages
import HomePage from './pages/HomePage';
import JobsPage from './pages/JobsPage';
import JobDetailsPage from './pages/JobDetailsPage';
import CompaniesPage from './pages/CompaniesPage';
import CompanyProfilePage from './pages/CompanyProfilePage';
import AboutPage from './pages/AboutPage';
import {
  LoginPage,
  RegisterPage,
  ForgotPasswordPage,
  ResetPasswordPage,
  AccessDeniedPage,
  NotFoundPage,
} from './pages/AuthPages';

// Shared Dashboard Pages
import NotificationsPage from './pages/NotificationsPage';
import AccountSettingsPage from './pages/AccountSettingsPage';

// Candidate Pages
import CandidateDashboardPage from './pages/candidate/CandidateDashboardPage';
import CandidateProfilePage from './pages/candidate/CandidateProfilePage';
import CandidateEditProfilePage from './pages/candidate/CandidateEditProfilePage';
import CandidateResumePage from './pages/candidate/CandidateResumePage';
import CandidateApplicationsPage from './pages/candidate/CandidateApplicationsPage';
import CandidateApplicationDetailPage from './pages/candidate/CandidateApplicationDetailPage';
import CandidateSavedJobsPage from './pages/candidate/CandidateSavedJobsPage';

// Recruiter Pages
import RecruiterDashboardPage from './pages/recruiter/RecruiterDashboardPage';
import RecruiterCompanyPage from './pages/recruiter/RecruiterCompanyPage';
import RecruiterJobFormPage from './pages/recruiter/RecruiterJobFormPage';
import RecruiterManageJobsPage from './pages/recruiter/RecruiterManageJobsPage';
import RecruiterApplicantsPage from './pages/recruiter/RecruiterApplicantsPage';
import RecruiterApplicantDetailPage from './pages/recruiter/RecruiterApplicantDetailPage';
import RecruiterInterviewsPage from './pages/recruiter/RecruiterInterviewsPage';

// Admin Pages
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminCompaniesPage from './pages/admin/AdminCompaniesPage';
import AdminJobsPage from './pages/admin/AdminJobsPage';
import AdminReportsPage from './pages/admin/AdminReportsPage';
import AdminStatisticsPage from './pages/admin/AdminStatisticsPage';

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              borderRadius: '12px',
              background: '#142D5E',
              color: '#FFFFFF',
              fontSize: '14px',
            },
          }}
        />
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/jobs" element={<JobsPage />} />
          <Route path="/internships" element={<JobsPage defaultJobType="Internship" />} />
          <Route path="/jobs/:id" element={<JobDetailsPage />} />
          <Route path="/companies" element={<CompaniesPage />} />
          <Route path="/companies/:id" element={<CompanyProfilePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
          <Route path="/access-denied" element={<AccessDeniedPage />} />

          {/* Candidate Routes */}
          <Route
            path="/candidate/dashboard"
            element={
              <ProtectedRoute allowedRoles={['Candidate']}>
                <CandidateDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/candidate/profile"
            element={
              <ProtectedRoute allowedRoles={['Candidate']}>
                <CandidateProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/candidate/profile/edit"
            element={
              <ProtectedRoute allowedRoles={['Candidate']}>
                <CandidateEditProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/candidate/resume"
            element={
              <ProtectedRoute allowedRoles={['Candidate']}>
                <CandidateResumePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/candidate/applications"
            element={
              <ProtectedRoute allowedRoles={['Candidate']}>
                <CandidateApplicationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/candidate/applications/:id"
            element={
              <ProtectedRoute allowedRoles={['Candidate']}>
                <CandidateApplicationDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/candidate/saved-jobs"
            element={
              <ProtectedRoute allowedRoles={['Candidate']}>
                <CandidateSavedJobsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/candidate/notifications"
            element={
              <ProtectedRoute allowedRoles={['Candidate']}>
                <NotificationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/candidate/settings"
            element={
              <ProtectedRoute allowedRoles={['Candidate']}>
                <AccountSettingsPage />
              </ProtectedRoute>
            }
          />

          {/* Recruiter Routes */}
          <Route
            path="/recruiter/dashboard"
            element={
              <ProtectedRoute allowedRoles={['Recruiter']}>
                <RecruiterDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recruiter/company"
            element={
              <ProtectedRoute allowedRoles={['Recruiter']}>
                <RecruiterCompanyPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recruiter/company/edit"
            element={
              <ProtectedRoute allowedRoles={['Recruiter']}>
                <RecruiterCompanyPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recruiter/jobs/create"
            element={
              <ProtectedRoute allowedRoles={['Recruiter']}>
                <RecruiterJobFormPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recruiter/jobs/edit/:id"
            element={
              <ProtectedRoute allowedRoles={['Recruiter']}>
                <RecruiterJobFormPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recruiter/jobs"
            element={
              <ProtectedRoute allowedRoles={['Recruiter']}>
                <RecruiterManageJobsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recruiter/applicants"
            element={
              <ProtectedRoute allowedRoles={['Recruiter']}>
                <RecruiterApplicantsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recruiter/applicants/:id"
            element={
              <ProtectedRoute allowedRoles={['Recruiter']}>
                <RecruiterApplicantDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recruiter/interviews"
            element={
              <ProtectedRoute allowedRoles={['Recruiter']}>
                <RecruiterInterviewsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recruiter/notifications"
            element={
              <ProtectedRoute allowedRoles={['Recruiter']}>
                <NotificationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recruiter/settings"
            element={
              <ProtectedRoute allowedRoles={['Recruiter']}>
                <AccountSettingsPage />
              </ProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <AdminUsersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/companies"
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <AdminCompaniesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/jobs"
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <AdminJobsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/reports"
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <AdminReportsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/statistics"
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <AdminStatisticsPage />
              </ProtectedRoute>
            }
          />

          {/* 404 Fallback */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
