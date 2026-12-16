import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";

const baseURL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080/api/v1";
export const api = axios.create({
  withCredentials: true,
  baseURL, headers: { "Content-Type": "application/json" }
});

type RetriableRequest = InternalAxiosRequestConfig & { _retry?: boolean };
let refreshInFlight: Promise<string | null> | null = null;

function clearSession() {
  localStorage.removeItem("repairhub.accessToken");
  localStorage.removeItem("repairhub.refreshToken");
  localStorage.removeItem("repairhub.user");
  window.dispatchEvent(new Event("repairhub:unauthorized"));
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("repairhub.accessToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const request = error.config as RetriableRequest | undefined;
    if (error.response?.status !== 401 || !request || request._retry || request.url?.includes("/auth/")) {
      return Promise.reject(error);
    }

    const refreshToken = localStorage.getItem("repairhub.refreshToken");
    if (!refreshToken) {
      clearSession();
      return Promise.reject(error);
    }

    request._retry = true;
    refreshInFlight ??= api
      .post<{ data: { accessToken: string; refreshToken: string } }>("/auth/refresh", { refreshToken })
      .then(({ data }) => {
        const tokens = data.data;
        localStorage.setItem("repairhub.accessToken", tokens.accessToken);
        localStorage.setItem("repairhub.refreshToken", tokens.refreshToken);
        return tokens.accessToken;
      })
      .catch(() => {
        clearSession();
        return null;
      })
      .finally(() => {
        refreshInFlight = null;
      });

    const accessToken = await refreshInFlight;
    if (!accessToken) return Promise.reject(error);
    request.headers.Authorization = `Bearer ${accessToken}`;
    return api(request);
  },
);
