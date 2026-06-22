import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

export const api = axios.create({ baseURL: API });

api.interceptors.request.use((config) => {
  const token = typeof window !== "undefined" ? window.localStorage.getItem("tdc_token") : null;
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err?.response?.status === 401) {
      const path = typeof window !== "undefined" ? window.location.pathname : "";
      if (path.startsWith("/admin") && path !== "/admin/login") {
        window.localStorage.removeItem("tdc_token");
        window.location.href = "/admin/login";
      }
    }
    return Promise.reject(err);
  }
);
