// ----------------------------------------------------------------------------
// ApiError — Custom error class that preserves server response details
// ----------------------------------------------------------------------------
// Instead of losing the server's error body (validation messages, etc.),
// ApiError extracts a human-readable detail from the body and includes it
// in the .message property. This way, store.error shows the actual backend
// error text (e.g., "O título precisa ter pelo menos 3 letras") instead of
// just "API Error: 400".
//
// .status: HTTP status code (e.g., 400, 401, 404, 500). 0 for network errors.
// .body: raw parsed response body (for advanced error handling if needed).
export class ApiError extends Error {
  constructor(
    public status: number,
    public body: unknown,
  ) {
    // Try to extract a readable message from the body (e.g., { message: "..." }
    // or { errors: { field: ["..."] } }). If nothing useful is found,
    // fall back to just "API Error: <status>".
    const detail = extractErrorMessage(body);
    super(detail ? `API Error: ${status} — ${detail}` : `API Error: ${status}`);
  }
}

// ----------------------------------------------------------------------------
// extractErrorMessage — Pulls a human-readable string from an error body
// ----------------------------------------------------------------------------
// Handles three common backend error body formats:
//   1. Plain string:    "Task not found"          → returns as-is
//   2. { message: "…" }: standard Fastify error    → returns body.message
//   3. { errors: … }:   Zod flattenError format   → JSON-stringifies errors
// Returns null if nothing recognizable is found (caller falls back to status).
export function extractErrorMessage(body: unknown): string | null {
  if (typeof body === "string") return body;
  if (body && typeof body === "object") {
    if ("message" in body && typeof body.message === "string") return body.message;
    if ("errors" in body) return JSON.stringify(body.errors);
  }
  return null;
}
