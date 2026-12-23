"use client"

import { useState, useEffect, useRef } from "react"
import type { ITask, ITaskWithSubtasks } from "@meu-projeto/types"
import {
  applyTaskFilters,
  INITIAL_TASK_FILTERS,
  type TaskFilterState,
} from "@/lib/task-filters"
import { useTasksStore } from "@/store/tasks-store"

export function useTaskBoard(initialTasks?: ITaskWithSubtasks[]) {
  const [filters, setFilters] = useState<TaskFilterState>(INITIAL_TASK_FILTERS)
  const [viewMode, setViewMode] = useState<"list" | "grid">("list")
  const [selectedTask, setSelectedTask] = useState<ITask | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [createDialogOpen, setCreateDialogOpen] = useState(false)

  const tasks = useTasksStore((s) => s.tasks)
  const syncing = useTasksStore((s) => s.syncing)
  const loading = useTasksStore((s) => s.loading)
  const error = useTasksStore((s) => s.error)
  const initializeTasks = useTasksStore((s) => s.initializeTasks)

  const initialized = useRef(false)

  useEffect(() => {
    if (initialTasks && !initialized.current) {
      initializeTasks(initialTasks)
      initialized.current = true
    }
  }, [initialTasks, initializeTasks])

  const safeTasks = Array.isArray(tasks) ? tasks : []
  const sortedTasks = applyTaskFilters(safeTasks, filters)

  function handleTaskClick(task: ITask) {
    setSelectedTask(task)
    setDialogOpen(true)
  }

  return {
    filters,
    setFilters,
    viewMode,
    setViewMode,
    selectedTask,
    dialogOpen,
    setDialogOpen,
    sortedTasks,
    handleTaskClick,
    createDialogOpen,
    setCreateDialogOpen,
    syncing,
    loading,
    error,
  }
}
