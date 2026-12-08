import type {
  ITask,
  CreateTaskInput,
  UpdateTaskInput,
  TaskListQuery,
  TaskReorderInput,
} from "@meu-projeto/types";
import { apiGet, apiPost, apiPatch, apiDelete } from "./client";

// ============================================================================
// taskApi — Task CRUD endpoints (matches backend routes/tasks.routes.ts)
// ============================================================================
// Split into "org" methods (requires groupId + org membership) and
// "personal" methods (requires only auth, no org context).

export const taskApi = {
  // List org tasks with filters (status, priority, assignee, tag, milestone, search)
  listOrg: (groupId: string, query?: TaskListQuery) =>
    apiGet<{ tasks: ITask[]; total: number }>(`/api/groups/${groupId}/tasks`, {
      query: query as Record<string, string>,
    }),

  // Get a single task with relations (subtasks, tags, time entries, comments count)
  getOrg: (groupId: string, taskId: string) =>
    apiGet<ITask>(`/api/groups/${groupId}/tasks/${taskId}`),

  // Create a task in an org (with optional parentId for subtasks)
  createOrg: (groupId: string, body: CreateTaskInput) =>
    apiPost<ITask, CreateTaskInput>(`/api/groups/${groupId}/tasks`, body),

  // Partial update (title, status, priority, dueDate, etc.)
  updateOrg: (groupId: string, taskId: string, body: UpdateTaskInput) =>
    apiPatch<ITask, UpdateTaskInput>(`/api/groups/${groupId}/tasks/${taskId}`, body),

  // Delete a task (cascades to subtasks)
  deleteOrg: (groupId: string, taskId: string) =>
    apiDelete<ITask>(`/api/groups/${groupId}/tasks/${taskId}`),

  // Reorder a task within its status column (Kanban drag-and-drop)
  reorderOrg: (groupId: string, taskId: string, body: TaskReorderInput) =>
    apiPatch<ITask, TaskReorderInput>(`/api/groups/${groupId}/tasks/${taskId}/reorder`, body),

  // List personal tasks (not tied to any org) with same filters
  listPersonal: (query?: TaskListQuery, options?: { headers?: Record<string, string> }) =>
    apiGet<{ tasks: ITask[]; total: number }>("/api/tasks", {
      query: query as Record<string, string>,
      headers: options?.headers,
    }),

  // Get a personal task by ID
  getPersonal: (taskId: string, options?: { headers?: Record<string, string> }) =>
    apiGet<ITask>(`/api/tasks/${taskId}`, { headers: options?.headers }),

  // Create a personal task
  createPersonal: (body: CreateTaskInput) =>
    apiPost<ITask, CreateTaskInput>("/api/tasks", body),

  // Update a personal task
  updatePersonal: (taskId: string, body: UpdateTaskInput) =>
    apiPatch<ITask, UpdateTaskInput>(`/api/tasks/${taskId}`, body),

  // Delete a personal task
  deletePersonal: (taskId: string) =>
    apiDelete<ITask>(`/api/tasks/${taskId}`),

  // Reorder a personal task
  reorderPersonal: (taskId: string, body: TaskReorderInput) =>
    apiPatch<ITask, TaskReorderInput>(`/api/tasks/${taskId}/reorder`, body),
};
