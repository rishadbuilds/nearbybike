import axios, { type InternalAxiosRequestConfig } from "axios";
import type { AuthSession } from "../../features/auth/types";

const baseURL = import.meta.env.VITE_API_BASE_URL?.trim();
export const apiConfigurationError = "VITE_API_BASE_URL must be set in frontend/.env before using API features.";
let accessToken: string | null = null;
let refreshInFlight: Promise<AuthSession | null> | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export const apiClient = axios.create({
  baseURL,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

const refreshClient = axios.create({ baseURL, withCredentials: true });

export function refreshAuthSession() {
  if (!baseURL) return Promise.resolve(null);
  refreshInFlight ??= refreshClient
    .post<AuthSession>("/auth/refresh")
    .then(({ data }) => data)
    .catch(() => null)
    .finally(() => { refreshInFlight = null; });
  return refreshInFlight;
}

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (!baseURL) return Promise.reject(new Error(apiConfigurationError));
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config as (InternalAxiosRequestConfig & { _retried?: boolean }) | undefined;
    if (error.response?.status !== 401 || !original || original._retried || original.url?.includes("/auth/refresh")) {
      return Promise.reject(error);
    }

    original._retried = true;
    const session = await refreshAuthSession();
    if (!session) {
      setAccessToken(null);
      return Promise.reject(error);
    }
    setAccessToken(session.accessToken);
    original.headers.Authorization = `Bearer ${session.accessToken}`;
    return apiClient(original);
  },
);
