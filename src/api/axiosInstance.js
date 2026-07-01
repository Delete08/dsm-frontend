// api/axiosInstance.js
// Shared axios instance for the DSM Consumer Portal.
// Base URL points to the Render-hosted DSM backend.
// To update after deployment: change BASE_URL only.

import axios from "axios";

const BASE_URL = "https://dsm-backend-mg4t.onrender.com";

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000, // Render free tier can be slow on cold start
});

// Attach meter_id and any auth token from session if present
api.interceptors.request.use((config) => {
  const stored = localStorage.getItem("dsm_consumer_auth");
  if (stored) {
    const { token } = JSON.parse(stored);
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Global error handler — if 401, clear session
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("dsm_consumer_auth");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

export default api;