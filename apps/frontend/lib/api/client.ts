import { ApiError } from "./errors"

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001"

export type ApiResult<T> =
    | { data: T; error: null }
    | { data: null; error: ApiError }

const REQUEST_TIMEOUT_MS = 15000

async function request<T>(
    path: string,
    options: RequestInit = {},
): Promise<ApiResult<T>> {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

    try {
        const hasBody = options.body !== undefined && options.body !== null
        const extraHeaders = options.headers as
            | Record<string, string>
            | undefined
        const headers: Record<string, string> = {
            ...extraHeaders,
        }
        if (hasBody) {
            headers["Content-Type"] = "application/json"
        }

        const res = await fetch(`${API_URL}${path}`, {
            ...options,
            signal: controller.signal,
            credentials: "include",
            headers,
        })

        clearTimeout(timer)

        if (!res.ok) {
            const body = await res.json().catch(() => null)
            return { data: null, error: new ApiError(res.status, body) }
        }

        if (res.status === 204) {
            return { data: null as T, error: null }
        }

        const data = await res.json()
        return { data, error: null }
    } catch (err) {
        clearTimeout(timer)

        const isAbort = err instanceof DOMException && err.name === "AbortError"
        const message = isAbort
            ? "Request timed out"
            : err instanceof Error
              ? err.message
              : "Unknown error"

        return {
            data: null,
            error: new ApiError(0, message),
        }
    }
}

export async function apiGet<T>(
    path: string,
    options?: {
        query?: Record<string, string>
        headers?: Record<string, string>
    },
) {
    const qs = options?.query
        ? `?${new URLSearchParams(options.query).toString()}`
        : ""
    return request<T>(`${path}${qs}`, {
        method: "GET",
        headers: options?.headers,
    })
}

export async function apiPost<T, TBody = unknown>(path: string, body: TBody) {
    return request<T>(path, {
        method: "POST",
        body: JSON.stringify(body),
    })
}

export async function apiPatch<T, TBody = unknown>(path: string, body: TBody) {
    return request<T>(path, {
        method: "PATCH",
        body: JSON.stringify(body),
    })
}

export async function apiDelete<T>(path: string) {
    return request<T>(path, { method: "DELETE" })
}
