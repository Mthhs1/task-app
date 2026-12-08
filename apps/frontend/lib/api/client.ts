import { ApiError } from "./errors";

// API_URL: base URL for all backend requests. In dev, this is
// http://localhost:3001 (the Fastify server). In production, this is
// set via NEXT_PUBLIC_API_URL to point to the deployed backend.
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

// ----------------------------------------------------------------------------
// ApiResult — Discriminated union for request results
// ----------------------------------------------------------------------------
// Every API call returns either { data: T, error: null } (success) or
// { data: null, error: ApiError } (failure). This pattern:
//   - Forces callers to handle both cases (no uncaught exceptions)
//   - Works well with TypeScript narrowing: if (result.error) { ... } else { result.data }
export type ApiResult<T> = { data: T; error: null } | { data: null; error: ApiError };

// REQUEST_TIMEOUT_MS: 15 seconds — generous enough for slow mobile connections
// but short enough that a hung request doesn't leave users stuck in loading
// forever. When the timer fires, AbortController.abort() cancels the fetch.
const REQUEST_TIMEOUT_MS = 15000;

// ----------------------------------------------------------------------------
// request — Core fetch wrapper with timeout, auth, and error handling
// ----------------------------------------------------------------------------
// This is the only function that actually calls fetch(). All apiGet/apiPost/
// apiPatch/apiDelete helpers delegate here, ensuring consistent behavior:
//   - credentials: 'include' sends the session cookie with every request
//   - Content-Type: application/json for all requests (bodies are JSON-stringified)
//   - AbortController enforces a 15s timeout
//   - Errors are wrapped in ApiError, never thrown to the caller
async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<ApiResult<T>> {
  // Create an AbortController to enforce the timeout. If the fetch hasn't
  // completed within REQUEST_TIMEOUT_MS, controller.abort() fires, which
  // causes the fetch promise to reject with a DOMException (AbortError).
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    // Build headers — only set Content-Type when there's a body
    const hasBody = options.body !== undefined && options.body !== null;
    const extraHeaders = options.headers as Record<string, string> | undefined;
    const headers: Record<string, string> = {
      ...extraHeaders,
    };
    if (hasBody) {
      headers["Content-Type"] = "application/json";
    }

    // Construct the full URL: API_URL + path (e.g., http://localhost:3001/api/tasks)
    const res = await fetch(`${API_URL}${path}`, {
      ...options, // method, body, etc. from the caller
      signal: controller.signal, // enables timeout cancellation
      credentials: "include", // send session cookie (critical for auth)
      headers,
    });

    // Clear the timeout — the request completed before the deadline.
    clearTimeout(timer);

    // Non-2xx response: extract the error body and return an ApiError.
    // res.json().catch(() => null) handles responses that aren't valid JSON
    // (e.g., 502 from a proxy with an HTML error page).
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      return { data: null, error: new ApiError(res.status, body) };
    }

    // 204 No Content: common for DELETE operations. No JSON body to parse,
    // so we return null cast as T (the caller's expected type).
    if (res.status === 204) {
      return { data: null as T, error: null };
    }

    // Success: parse the JSON body and return it as typed data.
    const data = await res.json();
    return { data, error: null };
  } catch (err) {
    // Always clear the timer — even on error, don't leave it dangling.
    clearTimeout(timer);

    // Distinguish timeout (abort) from other network errors so the caller
    // gets a meaningful message: "Request timed out" vs the raw error.
    const isAbort = err instanceof DOMException && err.name === "AbortError";
    const message = isAbort
      ? "Request timed out"
      : err instanceof Error ? err.message : "Unknown error";

    return {
      data: null,
      // status: 0 indicates a network-level failure (not an HTTP error).
      // This lets callers distinguish "server returned 500" (status=500)
      // from "couldn't reach server at all" (status=0).
      error: new ApiError(0, message),
    };
  }
}

// ----------------------------------------------------------------------------
// HTTP verb helpers — thin wrappers over request() for each HTTP method
// ----------------------------------------------------------------------------

// apiGet: appends query params as ?key=value&key2=value2 (URLSearchParams
// handles encoding). If no query is provided, the path is used as-is.
export async function apiGet<T>(
  path: string,
  options?: { query?: Record<string, string>; headers?: Record<string, string> },
) {
  const qs = options?.query ? `?${new URLSearchParams(options.query).toString()}` : "";
  return request<T>(`${path}${qs}`, { method: "GET", headers: options?.headers });
}

// apiPost: serializes the body to JSON and sends as POST.
export async function apiPost<T, TBody = unknown>(path: string, body: TBody) {
  return request<T>(path, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

// apiPatch: same as POST but uses PATCH (partial updates).
export async function apiPatch<T, TBody = unknown>(path: string, body: TBody) {
  return request<T>(path, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

// apiDelete: no body needed — DELETE is just the method and path.
export async function apiDelete<T>(path: string) {
  return request<T>(path, { method: "DELETE" });
}
