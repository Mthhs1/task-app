export class ApiError extends Error {
  constructor(
    public status: number,
    public body: unknown,
  ) {
    const detail = extractErrorMessage(body);
    super(detail ? `API Error: ${status} — ${detail}` : `API Error: ${status}`);
  }
}

export function extractErrorMessage(body: unknown): string | null {
  if (typeof body === "string") return body;
  if (body && typeof body === "object") {
    if ("message" in body && typeof body.message === "string") return body.message;
    if ("errors" in body) return JSON.stringify(body.errors);
  }
  return null;
}
