import type {
  ITaskWithSubtasks,
  CreateTaskInput,
  UpdateTaskInput,
  TaskListQuery,
  TaskReorderInput,
} from "@meu-projeto/types";
import { apiGet, apiPost, apiPatch, apiDelete } from "./client";

export const taskApi = {
  listOrg: (groupId: string, query?: TaskListQuery) =>
    apiGet<{ tasks: ITaskWithSubtasks[]; total: number }>(`/api/groups/${groupId}/tasks`, {
      query: query as Record<string, string>,
    }),

  getOrg: (groupId: string, taskId: string) =>
    apiGet<ITaskWithSubtasks>(`/api/groups/${groupId}/tasks/${taskId}`),

  createOrg: (groupId: string, body: CreateTaskInput) =>
    apiPost<ITaskWithSubtasks, CreateTaskInput>(`/api/groups/${groupId}/tasks`, body),

  updateOrg: (groupId: string, taskId: string, body: UpdateTaskInput) =>
    apiPatch<ITaskWithSubtasks, UpdateTaskInput>(`/api/groups/${groupId}/tasks/${taskId}`, body),

  deleteOrg: (groupId: string, taskId: string) =>
    apiDelete<ITaskWithSubtasks>(`/api/groups/${groupId}/tasks/${taskId}`),

  reorderOrg: (groupId: string, taskId: string, body: TaskReorderInput) =>
    apiPatch<ITaskWithSubtasks, TaskReorderInput>(`/api/groups/${groupId}/tasks/${taskId}/reorder`, body),

  listPersonal: (query?: TaskListQuery, options?: { headers?: Record<string, string> }) =>
    apiGet<{ tasks: ITaskWithSubtasks[]; total: number }>("/api/tasks", {
      query: query as Record<string, string>,
      headers: options?.headers,
    }),

  getPersonal: (taskId: string, options?: { headers?: Record<string, string> }) =>
    apiGet<ITaskWithSubtasks>(`/api/tasks/${taskId}`, { headers: options?.headers }),

  createPersonal: (body: CreateTaskInput) =>
    apiPost<ITaskWithSubtasks, CreateTaskInput>("/api/tasks", body),

  updatePersonal: (taskId: string, body: UpdateTaskInput) =>
    apiPatch<ITaskWithSubtasks, UpdateTaskInput>(`/api/tasks/${taskId}`, body),

  deletePersonal: (taskId: string) =>
    apiDelete<ITaskWithSubtasks>(`/api/tasks/${taskId}`),

  reorderPersonal: (taskId: string, body: TaskReorderInput) =>
    apiPatch<ITaskWithSubtasks, TaskReorderInput>(`/api/tasks/${taskId}/reorder`, body),
};
