import axios from 'axios';

/**
 * Centralized Axios client ready for Java Spring Boot REST API integration.
 * Set VITE_API_BASE_URL (e.g., http://localhost:8080/api/v1) and VITE_USE_MOCK_API=false
 * when connecting to a live Spring Boot backend.
 */
export const AUTH_STORAGE_KEY = 'cdac_lms_auth_v1';

export const USE_MOCK_API = import.meta.env.VITE_USE_MOCK_API !== 'false';

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  timeout: 12000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    try {
      const rawSession = localStorage.getItem(AUTH_STORAGE_KEY);
      if (rawSession) {
        const session = JSON.parse(rawSession);
        if (session?.token) {
          config.headers.Authorization = `Bearer ${session.token}`;
        }
      }
    } catch {
      // Ignore malformed storage entries
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error?.response?.data?.message ||
      error?.message ||
      'An unexpected network error occurred.';
    return Promise.reject(new Error(message));
  }
);
