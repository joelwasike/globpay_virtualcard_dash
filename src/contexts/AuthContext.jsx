import { createContext, useContext, useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';
import api, { API_BASE_URL } from '../config/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const token = localStorage.getItem('admin_token');
    if (token) {
      try {
        const decoded = jwtDecode(token);
        const adminId = decoded.admin_id ?? decoded.adminId;
        const exp = decoded.exp;
        if (exp && exp * 1000 > Date.now() && adminId != null) {
          if (!cancelled) {
            setUser({
              id: typeof adminId === 'number' ? adminId : Number(adminId),
              email: decoded.email ?? '',
              name: decoded.name || 'Admin'
            });
          }
        } else {
          localStorage.removeItem('admin_token');
        }
      } catch (error) {
        console.error('Token decode error:', error);
        localStorage.removeItem('admin_token');
      }
    }
    setLoading(false);
    return () => { cancelled = true; };
  }, []);

  const login = async (email, password) => {
    try {
      const response = await api.post('/api/v1/admin/login', { email, password });
      if (response.data?.success && response.data?.token) {
        const token = response.data.token;
        localStorage.setItem('admin_token', token);
        const data = response.data.data || {};
        const adminId = data.admin_id ?? data.adminId;
        setUser({
          id: typeof adminId === 'number' ? adminId : Number(adminId),
          email: data.email ?? '',
          name: data.name || 'Admin'
        });
        return { success: true };
      }
      return { success: false, error: response.data?.message || 'Login failed' };
    } catch (err) {
      return {
        success: false,
        error: err.response?.data?.message || err.message || 'Login failed'
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('admin_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, api }}>
      {children}
    </AuthContext.Provider>
  );
};
