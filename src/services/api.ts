import { CmsPagination } from "./cms.types";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:4000/api/v1";

const TOKEN_STORAGE_KEY = "mds_admin_jwt";
const CACHE_TTL_MS = 30_000;

interface CacheEntry {
  expiresAt: number;
  value: ApiEnvelope<unknown>;
}

// Short-lived in-memory cache only (never persisted to localStorage)
const memoryCache = new Map<string, CacheEntry>();

export function clearApiCache() {
  memoryCache.clear();
}

export class CmsApiError extends Error {
  public readonly status: number;
  public readonly errors: Array<{ field?: string; message: string }>;

  constructor(
    message: string,
    status: number,
    errors: Array<{ field?: string; message: string }> = []
  ) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null) {
  if (typeof window === "undefined") return;
  if (!token) {
    clearApiCache();
  }
  try {
    if (token) {
      window.sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage restrictions
  }
}

export interface ApiEnvelope<T> {
  success: true;
  message: string;
  data: T;
  pagination?: CmsPagination;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<ApiEnvelope<T>> {
  const method = (options.method || "GET").toUpperCase();
  const isCacheableGet = method === "GET" && !path.startsWith("/auth/");

  if (isCacheableGet) {
    const cached = memoryCache.get(path);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.value as ApiEnvelope<T>;
    }
  } else if (method !== "GET") {
    // Invalidate cached views immediately on any mutation
    clearApiCache();
  }

  const token = getStoredToken();
  const headers = new Headers(options.headers);
  if (!headers.has("Content-Type") && options.body && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
      credentials: "include",
    });
  } catch {
    throw new CmsApiError(
      `Cannot connect to backend API (${API_BASE_URL}). Ensure the Express server is running.`,
      0
    );
  }

  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.success) {
    throw new CmsApiError(
      json?.message || `Request failed (${res.status})`,
      res.status,
      Array.isArray(json?.errors) ? json.errors : []
    );
  }

  if (isCacheableGet) {
    memoryCache.set(path, {
      expiresAt: Date.now() + CACHE_TTL_MS,
      value: json as ApiEnvelope<unknown>,
    });
  }

  return json as ApiEnvelope<T>;
}

export function uploadWithProgress<T>(
  path: string,
  file: File,
  onProgress: (percent: number) => void
): Promise<ApiEnvelope<T>> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${API_BASE_URL}${path}`);
    xhr.withCredentials = true;

    const token = getStoredToken();
    if (token) {
      xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    }

    xhr.upload.onprogress = (evt) => {
      if (evt.lengthComputable) {
        onProgress(Math.round((evt.loaded / evt.total) * 100));
      }
    };

    xhr.onload = () => {
      try {
        const json = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && json?.success) {
          clearApiCache();
          resolve(json as ApiEnvelope<T>);
        } else {
          reject(
            new CmsApiError(
              json?.message || `Upload failed (${xhr.status})`,
              xhr.status,
              Array.isArray(json?.errors) ? json.errors : []
            )
          );
        }
      } catch {
        reject(new CmsApiError(`Upload failed (${xhr.status})`, xhr.status));
      }
    };

    xhr.onerror = () => {
      reject(new CmsApiError("Network error during upload", 0));
    };

    const formData = new FormData();
    formData.append("file", file);
    xhr.send(formData);
  });
}
