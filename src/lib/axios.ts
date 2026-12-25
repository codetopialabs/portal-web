import axios, { type AxiosRequestConfig } from "axios";
import { checkService, isOutage, useServiceStore } from "@/store/service.store";

const axiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: { "Content-Type": "application/json" },
});

// Extend Axios request config to support silent error suppression.
// Add silentError: true to any request config to skip the error toast.
declare module "axios" {
  interface AxiosRequestConfig {
    silentError?: boolean;
  }
}

// ─── helpers ──────────────────────────────────────────────────────────────────

function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.split("; ").find((r) => r.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split("=")[1]) : null;
}

function setCookie(name: string, value: string, maxAge: number) {
  // biome-ignore lint/suspicious/noDocumentCookie: legacy cookie storage for auth tokens
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; SameSite=Lax`;
}

function deleteCookie(name: string) {
  // biome-ignore lint/suspicious/noDocumentCookie: legacy cookie storage for auth tokens
  document.cookie = `${name}=; path=/; max-age=0`;
}

function clearAuthCookies() {
  deleteCookie("accessToken");
  deleteCookie("refreshToken");
  deleteCookie("isOnboarded");
}

// ─── request interceptor — attach access token ────────────────────────────────

axiosInstance.interceptors.request.use((config) => {
  const token = getCookie("accessToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ─── silent token refresh ─────────────────────────────────────────────────────

let isRefreshing = false;
// Queue of { resolve, reject } for requests waiting on a refresh
let refreshQueue: Array<{ resolve: (token: string) => void; reject: (err: unknown) => void }> = [];

function drainQueue(token: string) {
  refreshQueue.forEach((p) => {
    p.resolve(token);
  });
  refreshQueue = [];
}

function rejectQueue(err: unknown) {
  refreshQueue.forEach((p) => {
    p.reject(err);
  });
  refreshQueue = [];
}

async function attemptRefresh(): Promise<string> {
  const refreshToken = getCookie("refreshToken");
  if (!refreshToken) throw new Error("No refresh token");

  // Call the refresh endpoint directly (not through axiosInstance to avoid loops).
  // Hard 15s timeout — if the server doesn't respond, fail fast with a network error
  // rather than leaving the user stuck on the loading screen indefinitely.
  const res = await axios.post(
    `${process.env.NEXT_PUBLIC_API_URL}/auth/token/refresh/`,
    { refresh_token: refreshToken },
    { headers: { "Content-Type": "application/json" }, timeout: 15_000 }
  );

  // Response envelope: { data: { accessToken, refreshToken, tokenType, expiresIn } }
  const data = res.data?.data;
  const accessTokenValue = data?.accessToken ?? data?.access_token;
  const refreshTokenValue = data?.refreshToken ?? data?.refresh_token;
  const expiresInValue = data?.expiresIn ?? data?.expires_in;

  if (!accessTokenValue || !refreshTokenValue) throw new Error("Invalid refresh response");

  // Persist new tokens
  setCookie("accessToken", accessTokenValue, expiresInValue ?? 900);
  setCookie("refreshToken", refreshTokenValue, 60 * 60 * 24 * 7);

  // Sync the auth store in-memory session without importing it here
  // (the store reads from cookies on next access, so this is sufficient)

  return accessTokenValue as string;
}

// ─── response interceptor — handle 401 ───────────────────────────────────────

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };

    // Only attempt refresh on 401, and not on the refresh endpoint itself
    const is401 = error.response?.status === 401;
    const isRefreshEndpoint = originalRequest.url?.includes("/auth/token/refresh/");
    const isLoginEndpoint = originalRequest.url?.includes("/auth/login/");
    const alreadyRetried = originalRequest._retry;

    if (is401 && !isRefreshEndpoint && !isLoginEndpoint && !alreadyRetried) {
      originalRequest._retry = true;

      if (isRefreshing) {
        // Another refresh is in flight — queue this request
        return new Promise((resolve, reject) => {
          refreshQueue.push({
            resolve: (token) => {
              if (originalRequest.headers) {
                originalRequest.headers.Authorization = `Bearer ${token}`;
              }
              resolve(axiosInstance(originalRequest));
            },
            reject,
          });
        });
      }

      isRefreshing = true;

      try {
        const newToken = await attemptRefresh();
        isRefreshing = false;
        drainQueue(newToken);

        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
        }
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        isRefreshing = false;

        const isNetworkError =
          (typeof navigator !== "undefined" && !navigator.onLine) ||
          (axios.isAxiosError(refreshError) &&
            (!refreshError.response || refreshError.code === "ECONNABORTED"));

        if (isNetworkError) {
          const errMsg =
            axios.isAxiosError(refreshError) && refreshError.code === "ECONNABORTED"
              ? "Connection timed out. Please try again."
              : "You appear to be offline. Please check your connection and try again.";
          checkService();
          const netError = new Error(errMsg);
          rejectQueue(netError);
          return Promise.reject(netError);
        }

        rejectQueue(refreshError);

        // Our side couldn't answer (down or too busy). That says nothing about
        // the session, so keep it: signing people out is only for a refused one.
        const refreshStatus = axios.isAxiosError(refreshError)
          ? refreshError.response?.status
          : undefined;
        if (refreshStatus && (refreshStatus >= 500 || refreshStatus === 429)) {
          if (isOutage(refreshStatus)) checkService();
          return Promise.reject(refreshError);
        }

        // Refresh failed (invalid token) — clear cookies and the in-memory
        // stores. We deliberately do NOT force-navigate here: this
        // interceptor runs for every request on every page, including
        // public ones (e.g. a member's public profile) that never
        // required a session in the first place. Whether to redirect to
        // /login is a per-route decision that belongs to RouteGuard,
        // which already reacts to the session being cleared. We just
        // leave a flag so the login page can explain *why* it landed
        // there, for the pages where RouteGuard does redirect.
        clearAuthCookies();

        // Clear Zustand stores without importing them at module level
        // (avoids circular dependency: store → axios → store).
        if (typeof window !== "undefined") {
          try {
            const { useAuthStore } = await import("@/store/auth.store");
            const { useUserStore } = await import("@/store/user.store");
            useAuthStore.getState().clearSession();
            useUserStore.getState().reset();
          } catch {
            // If dynamic import fails for any reason, the cookie clear above
            // is still sufficient.
          }
          sessionStorage.setItem("sessionExpired", "1");
        }
        return Promise.reject(refreshError);
      }
    }

    // ─── normalise error messages ────────────────────────────────────────────

    if (!error.response) {
      if (typeof window !== "undefined" && !axios.isCancel(error)) checkService();
      return Promise.reject(
        new Error(
          error.code === "ECONNABORTED"
            ? "Request timed out. Please try again."
            : "Unable to reach the server. Please check your connection."
        )
      );
    }

    const data = error.response?.data;
    const errors = data?.errors;

    // ─── Extract error message ────────────────────────────────────────────────
    let errorMessage = error.message || "An unexpected error occurred";

    if (errors && typeof errors === "object") {
      errorMessage = errors.detail
        ? String(errors.detail)
        : (() => {
            const firstKey = Object.keys(errors)[0];
            const firstMsg = errors[firstKey];
            return String(Array.isArray(firstMsg) ? firstMsg[0] : firstMsg);
          })();
    }

    // ─── Toast notification ──────────────────────────────────────────────────
    // We only toast on the client side
    if (typeof window !== "undefined") {
      const is403 = error.response?.status === 403;
      const is401 = error.response?.status === 401;

      // We don't toast 401s because they are handled by refresh/redirect logic.
      // Callers can set silentError: true on the request config to suppress toasts
      // for expected errors they handle inline (e.g. criteria 403 in BadgeForm).
      const isSilent = Boolean(originalRequest.silentError);
      if (!is401 && !isSilent) {
        const { toast } = require("sonner");
        const showToast = () =>
          toast.error(is403 ? "Permission Denied" : "Error", {
            description: errorMessage,
          });
        if (isOutage(error.response.status)) {
          // When the whole service is out, its own screen says so instead.
          checkService().then(() => {
            if (useServiceStore.getState().status === "ok") showToast();
          });
        } else {
          showToast();
        }
      }
    }

    const err = new Error(errorMessage) as Error & { code?: string; status?: number };
    err.status = error.response?.status;
    if (errors?.code) err.code = errors.code;

    return Promise.reject(err);
  }
);

export default axiosInstance;
