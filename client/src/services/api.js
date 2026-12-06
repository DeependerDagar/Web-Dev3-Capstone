import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function getApiErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  return error?.response?.data?.message || error?.message || fallback;
}

export function getCompanyLogoUrl(companyId) {
  return `${API_BASE_URL}/companies/${companyId}/logo`;
}

export function getApplicationResumeUrl(applicationId) {
  return `${API_BASE_URL}/applications/${applicationId}/resume`;
}

export function getMyResumeUrl() {
  return `${API_BASE_URL}/candidates/resume/me`;
}

export default api;
