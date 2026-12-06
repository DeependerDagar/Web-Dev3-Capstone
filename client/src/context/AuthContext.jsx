import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [candidateProfile, setCandidateProfile] = useState(null);
  const [company, setCompany] = useState(null);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [loading, setLoading] = useState(true);

  const refreshMe = useCallback(async () => {
    try {
      const res = await api.get('/auth/me');
      const data = res.data?.data;
      setUser(data.user);
      setCandidateProfile(data.candidateProfile || null);
      setCompany(data.company || null);
      setUnreadNotifications(data.unreadNotifications || 0);
      return data.user;
    } catch {
      setUser(null);
      setCandidateProfile(null);
      setCompany(null);
      setUnreadNotifications(0);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshMe();
  }, [refreshMe]);

  const login = async (credentials) => {
    const res = await api.post('/auth/login', credentials);
    await refreshMe();
    return res.data?.data;
  };

  const register = async (payload) => {
    const res = await api.post('/auth/register', payload);
    await refreshMe();
    return res.data?.data;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      setUser(null);
      setCandidateProfile(null);
      setCompany(null);
      setUnreadNotifications(0);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        candidateProfile,
        company,
        unreadNotifications,
        setUnreadNotifications,
        loading,
        login,
        register,
        logout,
        refreshMe,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
