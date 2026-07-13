import axios from "axios";
import {
  getRefreshToken,
  getToken,
  removeRefreshToken,
  removeToken,
  saveToken,
} from "../utils/storage";

const API_BASE_URL = "http://10.248.66.67:8000";

export const api = axios.create({
  baseURL: API_BASE_URL,
});

// Attach access token to requests
api.interceptors.request.use(async (config) => {
  const token = await getToken();

  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Response interceptor to attempt refresh on expired access tokens
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response &&
      error.response.status === 401 &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;

      const refreshToken = await getRefreshToken();

      if (refreshToken) {
        try {
          const res = await api.post("/auth/jwt/refresh/", {
            refresh: refreshToken,
          });

          const newAccess = res.data.access;

          if (newAccess) {
            await saveToken(newAccess);
            api.defaults.headers.common["Authorization"] =
              `Bearer ${newAccess}`;
            originalRequest.headers["Authorization"] = `Bearer ${newAccess}`;
            return api(originalRequest);
          }
        } catch (refreshError) {
          await removeToken();
          await removeRefreshToken();
        }
      }
    }

    return Promise.reject(error);
  },
);
