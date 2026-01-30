import axios from 'axios';

// VirtualPay backend API (admin dashboard)
const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://vc.globpay.ai';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json'
  },
  withCredentials: false
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('admin_token');
  if (token && !config.url?.includes('/admin/login') && !config.url?.includes('/admin/register')) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('admin_token');
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
export { API_BASE_URL };
