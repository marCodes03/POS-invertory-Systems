import React, { createContext, useState, useEffect, useContext } from 'react';
import { authService } from '../services/auth.service';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.getSavedUser());
  const [loading, setLoading] = useState(true);

  // Authenticate from saved token or wait for explicit login
  useEffect(() => {
    async function initAuth() {
      try {
        const savedToken = localStorage.getItem('copper_crema_token');
        if (savedToken) {
          const res = await authService.getCurrentUser();
          if (res?.data?.user) {
            setUser(res.data.user);
            localStorage.setItem('copper_crema_user', JSON.stringify(res.data.user));
          } else {
            // Token invalid or user not found
            authService.logout();
            setUser(null);
          }
        } else {
          // No active session — user must log in
          setUser(null);
        }
      } catch (err) {
        console.warn('Auth session expired or unreachable:', err);
        authService.logout();
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    initAuth();
  }, []);

  const login = async (email, password) => {
    const data = await authService.login(email, password);
    setUser(data.user);
    return data;
  };

  const loginAsAdmin = async () => {
    return login('admin@coppercrema.com', 'Admin123!');
  };

  const loginAsBarista = async () => {
    return login('barista@coppercrema.com', 'Barista123!');
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    try {
      localStorage.removeItem('cc_active_screen');
    } catch {}
  };

  const value = {
    user,
    loading,
    isAdmin: user?.role_code === 'ADMIN',
    isCashier: user?.role_code === 'CASHIER',
    login,
    loginAsAdmin,
    loginAsBarista,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
