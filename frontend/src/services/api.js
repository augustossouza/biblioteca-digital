import axios from 'axios';
import { clearAuthSession, readAuthToken } from '../utils/authStorage.js';

const apiBaseUrl = import.meta.env.VITE_API_URL
  || (import.meta.env.DEV ? 'http://localhost:8080' : '');

if (!apiBaseUrl) {
  throw new Error('VITE_API_URL must be configured for production.');
}

const api = axios.create({
  baseURL: apiBaseUrl,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = readAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && readAuthToken()) {
      clearAuthSession();
      window.dispatchEvent(new Event('biblioteca:unauthorized'));
    }
    return Promise.reject(error);
  },
);

export default api;
