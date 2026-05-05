import axios from 'axios';
import API_BASE_URL from '../config/constants';

/**
 * apiClient — the single Axios instance for the entire frontend.
 *
 * HOW FRONTEND TALKS TO BACKEND:
 * Every page/component imports a service (authService, contentService, etc.)
 * which uses this apiClient. It automatically:
 *   1. Attaches the JWT token from localStorage to every request header
 *   2. Catches 401 (token expired) globally and redirects to login
 *   3. Ensures base URL always points to the Express backend (port 5000)
 *
 * Flow: React Component → service function → apiClient → Express route
 *       → controller → MongoDB → response → React state update
 */
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 60000, // 60s — Gemini calls can take 10-20s
});

// REQUEST INTERCEPTOR: Attach stored JWT to every outgoing request
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('repurify_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// RESPONSE INTERCEPTOR: Handle auth failures globally
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('repurify_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default apiClient;
