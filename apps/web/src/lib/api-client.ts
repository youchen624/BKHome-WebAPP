// /apps/web/src/lib/api-client.ts
export interface RequestOptions extends RequestInit {
  retries?: number;
  retryDelay?: number;
  onAuthExpired?: () => void;
  // save data func
}

const RETRY_STATUS_CODES = [408, 504];
let isRedirectingToLogin = false;
// 401 once

export async function http<T>(
  endpoint: string,
  options: RequestOptions = {},
): Promise<T> {
  const {
    retries = 2,
    retryDelay = 1000,
    onAuthExpired,
    ...fetchConfig
  } = options;

  const baseURL = import.meta.env.VITE_API_BASE_URL || "";
  const method = (fetchConfig.method || "GET").toUpperCase();

  const headers = new Headers(fetchConfig.headers);
  if (!headers.has("Content-Type") && !(fetchConfig.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  // GET only
  const maxRetries = method === "GET" ? retries : 0;

  // fetch
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetch(`${baseURL}${endpoint}`, {
        ...fetchConfig,
        headers,
        credentials: "include",
      });

      // 401: token expired -> save data to session -> clear token -> login?goto=
      if (response.status === 401 && !endpoint.endsWith('/auth/login')) {
        if (onAuthExpired) {
          onAuthExpired();
        }

        if (!isRedirectingToLogin && window.location.pathname !== "/login") {
          isRedirectingToLogin = true;
          const currentPath = encodeURIComponent(
            window.location.pathname + window.location.search,
          );
          window.location.href = `/login?goto=${currentPath}`;
        }

        throw new Error("Please login"); // expired, pls again
      }

      // retry codes
      if (
        RETRY_STATUS_CODES.includes(response.status) &&
        attempt < maxRetries
      ) {
        await new Promise((res) => setTimeout(res, retryDelay * (attempt + 1)));
        continue;
      }

      // not ok
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Request failed (${response.status})`);
      }

      // 204
      if (response.status === 204) {
        return {} as T;
      }

      return (await response.json()) as T;
    } catch (error) {
      if (attempt === maxRetries) throw error;
      await new Promise((res) => setTimeout(res, retryDelay * (attempt + 1)));
    }
  }

  throw new Error("Fetch request error");
}
