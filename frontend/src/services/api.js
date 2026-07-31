import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  timeout: 15000,
});

/**
 * Attach the Firebase ID token to every request.
 * If the backend rejects the token (401), refresh it once and retry —
 * this keeps long sessions alive without asking the user to re-login.
 */
const getToken = async () => {
  const { auth } = await import("../firebase/auth");
  const user = auth.currentUser;
  if (!user) return null;
  return user.getIdToken();
};

api.interceptors.request.use(async (config) => {
  const token = await getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Shared promise so concurrent 401s all await the same token refresh and retry.
let refreshPromise = null;

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        if (!refreshPromise) {
          const { auth } = await import("../firebase/auth");
          const user = auth.currentUser;
          if (!user) {
            window.dispatchEvent(new CustomEvent("auth:expired"));
            return Promise.reject(error);
          }
          refreshPromise = user.getIdToken(true).finally(() => {
            refreshPromise = null;
          });
        }
        await refreshPromise;
        const token = await getToken();
        if (token) original.headers.Authorization = `Bearer ${token}`;
        return api(original);
      } catch {
        window.dispatchEvent(new CustomEvent("auth:expired"));
      }
    }
    return Promise.reject(error);
  }
);

/** Normalise API errors into a readable message. */
export function getApiError(error, fallback = "Something went wrong. Please try again.") {
  if (error?.response?.data?.message) return error.response.data.message;
  if (error?.message) return error.message;
  return fallback;
}

export default api;
