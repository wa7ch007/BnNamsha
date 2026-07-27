import axios from 'axios';

// In local dev this stays '/api' and goes through Vite's proxy (vite.config.ts).
// In production, set VITE_API_URL to the deployed backend's URL, e.g.
// https://your-server-project.vercel.app/api
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('admin_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
