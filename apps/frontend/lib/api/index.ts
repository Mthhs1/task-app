// ============================================================================
// Typed HTTP API Client
//
// Centralizes all frontend-to-backend HTTP communication. Provides:
//   - A typed fetch wrapper with cookie auth, timeout, and error extraction
//   - Namespaced API modules (taskApi, tagApi, etc.) matching backend routes
//
// All methods return { data, error } tuples — no exceptions thrown to callers.
// This forces calling code to handle both success and error paths explicitly.
// ============================================================================

export { ApiError } from "./errors";
export type { ApiResult } from "./client";
export { apiGet, apiPost, apiPatch, apiDelete } from "./client";

export { taskApi } from "./tasks";
export { tagApi } from "./tags";
export { milestoneApi } from "./milestones";
export { timeApi } from "./time";
export { commentApi } from "./comments";
export { notificationApi } from "./notifications";
export { userApi } from "./user";
export { groupApi } from "./groups";
