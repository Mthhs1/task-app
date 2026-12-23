import type { ITask, Priority, TaskStatus } from "@meu-projeto/types"
import { PRIORITY_ORDER } from "@/lib/constants"

export type DateFilterPreset = "all" | "today" | "7d" | "30d"
export type CompletionDateFilterPreset = DateFilterPreset | "has_date"

export interface TaskFilterState {
  statuses: TaskStatus[]
  priorities: Priority[]
  createdAt: DateFilterPreset
  completedAt: CompletionDateFilterPreset
}

export const INITIAL_TASK_FILTERS: TaskFilterState = {
  statuses: [],
  priorities: [],
  createdAt: "all",
  completedAt: "all",
}

export const CREATED_DATE_OPTIONS: {
  value: DateFilterPreset
  label: string
}[] = [
  { value: "all", label: "Qualquer data" },
  { value: "today", label: "Hoje" },
  { value: "7d", label: "Últimos 7 dias" },
  { value: "30d", label: "Últimos 30 dias" },
]

export const COMPLETED_DATE_OPTIONS: {
  value: CompletionDateFilterPreset
  label: string
}[] = [
  { value: "all", label: "Qualquer data" },
  { value: "has_date", label: "Com data de conclusão" },
  { value: "today", label: "Hoje" },
  { value: "7d", label: "Últimos 7 dias" },
  { value: "30d", label: "Últimos 30 dias" },
]

function parseTaskDate(value: Date | string | null | undefined): Date | null {
  if (!value) return null
  const date = typeof value === "string" ? new Date(value) : value
  return Number.isNaN(date.getTime()) ? null : date
}

function getStartOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

function matchesDatePreset(
  value: Date | string | null | undefined,
  preset: CompletionDateFilterPreset,
  now: Date,
): boolean {
  if (preset === "all") return true

  const parsed = parseTaskDate(value)
  if (!parsed) return false
  if (preset === "has_date") return true

  const startOfToday = getStartOfDay(now)

  if (preset === "today") {
    const startOfTomorrow = new Date(startOfToday)
    startOfTomorrow.setDate(startOfTomorrow.getDate() + 1)
    return parsed >= startOfToday && parsed < startOfTomorrow
  }

  const days = preset === "7d" ? 7 : 30
  const rangeStart = new Date(startOfToday)
  rangeStart.setDate(rangeStart.getDate() - (days - 1))
  return parsed >= rangeStart
}

export function countActiveTaskFilters(filters: TaskFilterState): number {
  return (
    filters.statuses.length +
    filters.priorities.length +
    (filters.createdAt !== "all" ? 1 : 0) +
    (filters.completedAt !== "all" ? 1 : 0)
  )
}

export function applyTaskFilters<T extends ITask>(
  tasks: T[],
  filters: TaskFilterState,
): T[] {
  const statusSet =
    filters.statuses.length > 0 ? new Set(filters.statuses) : null
  const prioritySet =
    filters.priorities.length > 0 ? new Set(filters.priorities) : null
  const now = new Date()

  const filtered = tasks.filter((task) => {
    if (statusSet && !statusSet.has(task.status)) return false
    if (prioritySet && !prioritySet.has(task.priority)) return false
    if (!matchesDatePreset(task.createdAt, filters.createdAt, now)) return false
    if (!matchesDatePreset(task.completedAt, filters.completedAt, now)) {
      return false
    }
    return true
  })

  return filtered.toSorted(
    (a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority],
  )
}
