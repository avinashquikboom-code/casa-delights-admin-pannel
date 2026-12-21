'use client';

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { adminApi, clearAdminTokens, getAdminTokens, setAdminTokens } from '@/lib/api';

const AdminAuthContext = createContext(null);
export const useAdminAuth = () => useContext(AdminAuthContext);

export default function AdminProviders({ children }) {
  const [qc] = useState(() => new QueryClient({ defaultOptions: { queries: { staleTime: 20_000, refetchOnWindowFocus: false } } }));
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [toastMsg, setToastMsg] = useState(null);

  const toast = useCallback((text, type = 'success') => {
    setToastMsg({ text, type });
    setTimeout(() => setToastMsg(null), 3200);
  }, []);

  useEffect(() => {
    const { accessToken } = getAdminTokens();
    if (!accessToken) {
      setReady(true);
      return;
    }
    adminApi('/auth/me')
      .then((res) => setUser(res.data))
      .catch(() => {
        clearAdminTokens();
        setUser(null);
      })
      .finally(() => setReady(true));
  }, []);

  const login = async (email, password) => {
    const res = await adminApi('/auth/login', { method: 'POST', auth: false, body: { email, password } });
    const role = res.data.user.role;
    if (!['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'OPS', 'SUPPORT'].includes(role)) {
      throw new Error('This account does not have admin dashboard access');
    }
    setAdminTokens(res.data.accessToken, res.data.refreshToken);
    localStorage.setItem('cd_admin_user', JSON.stringify(res.data.user));
    setUser(res.data.user);
    return res.data.user;
  };

  const logout = () => {
    clearAdminTokens();
    setUser(null);
    qc.clear();
  };

  return (
    <QueryClientProvider client={qc}>
      <AdminAuthContext.Provider value={{ user, ready, login, logout, toast }}>
        {children}
        {toastMsg && (
          <div className="fixed bottom-5 right-5 z-[60] flex items-center gap-2.5 rounded-xl bg-chocolate px-4 py-3 text-sm font-medium text-cream shadow-xl border border-gold/50">
            <i className={`fa-solid ${toastMsg.type === 'error' ? 'fa-circle-exclamation text-red-300' : 'fa-circle-check text-gold'}`} />
            <span>{toastMsg.text}</span>
          </div>
        )}
      </AdminAuthContext.Provider>
    </QueryClientProvider>
  );
}
