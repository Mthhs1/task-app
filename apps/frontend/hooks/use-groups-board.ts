"use client"

import { useCallback, useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import type { IMyGroup, ITask } from "@meu-projeto/types"
import { taskApi } from "@/lib/api"
import {
  applyTaskFilters,
  INITIAL_TASK_FILTERS,
  type TaskFilterState,
} from "@/lib/task-filters"
import { useGroupsStore } from "@/store/groups-store"
import { useTasksStore } from "@/store/tasks-store"

export function useGroupsBoard() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const groups = useGroupsStore((s) => s.groups)
  const groupsLoading = useGroupsStore((s) => s.loading)
  const groupsInitialized = useGroupsStore((s) => s.initialized)
  const ensureLoaded = useGroupsStore((s) => s.ensureLoaded)
  const refreshGroups = useGroupsStore((s) => s.refreshGroups)

  const [filters, setFilters] = useState<TaskFilterState>(INITIAL_TASK_FILTERS)
  const [createGroupOpen, setCreateGroupOpen] = useState(false)
  const [taskCreateDialogOpen, setTaskCreateDialogOpen] = useState(false)
  const [taskCreateTargetGroupId, setTaskCreateTargetGroupId] = useState<
    string | null
  >(null)
  const [selectedTask, setSelectedTask] = useState<ITask | null>(null)
  const [taskDialogOpen, setTaskDialogOpen] = useState(false)
  const [inviteTargetGroup, setInviteTargetGroup] = useState<IMyGroup | null>(
    null,
  )
  const [groupTasks, setGroupTasks] = useState<Map<string, ITask[]>>(
    () => new Map(),
  )

  const storeTasks = useTasksStore((s) => s.tasks)
  const storeLoading = useTasksStore((s) => s.loading)
  const setGroupId = useTasksStore((s) => s.setGroupId)

  const rawGroupId = searchParams.get("groupId")
  const selectedGroupId =
    rawGroupId && groups.some((g) => g.id === rawGroupId) ? rawGroupId : null

  const setSelectedGroupId = useCallback(
    (groupId: string | null) => {
      if (groupId) {
        router.replace(`/dashboard/groups?groupId=${encodeURIComponent(groupId)}`)
      } else {
        router.replace("/dashboard/groups")
      }
    },
    [router],
  )

  useEffect(() => {
    void ensureLoaded()
  }, [ensureLoaded])

  useEffect(() => {
    if (groups.length === 0) return

    if (selectedGroupId === null) {
      let cancelled = false
      const fetchAllTasks = async () => {
        const entries = await Promise.all(
          groups.map(async (group) => {
            const result = await taskApi.listOrg(group.id)
            return [group.id, result.data?.tasks ?? []] as const
          }),
        )
        if (!cancelled) {
          setGroupTasks(new Map(entries))
        }
      }
      fetchAllTasks()
      return () => {
        cancelled = true
      }
    }

    setGroupId(selectedGroupId)
  }, [selectedGroupId, groups, setGroupId])

  const refreshGroupTasks = useCallback(
    async (groupId: string) => {
      const result = await taskApi.listOrg(groupId)
      if (result.data) {
        setGroupTasks((prev) => {
          const next = new Map(prev)
          next.set(groupId, result.data.tasks)
          return next
        })
      }
      void refreshGroups()
    },
    [refreshGroups],
  )

  function openTaskCreateForGroup(groupId: string) {
    setTaskCreateTargetGroupId(groupId)
    setTaskCreateDialogOpen(true)
  }

  function handleTaskClick(task: ITask) {
    setSelectedTask(task)
    setTaskDialogOpen(true)
  }

  function openInviteForGroup(group: IMyGroup) {
    setInviteTargetGroup(group)
  }

  function closeInviteDialog() {
    setInviteTargetGroup(null)
  }

  const isAllGroupsMode = selectedGroupId === null
  const visibleGroups = isAllGroupsMode
    ? groups
    : groups.filter((group) => group.id === selectedGroupId)

  function getTasksForGroup(groupId: string): ITask[] {
    const rawTasks = isAllGroupsMode ? (groupTasks.get(groupId) ?? []) : storeTasks
    return applyTaskFilters(rawTasks, filters)
  }

  return {
    groups,
    visibleGroups,
    selectedGroupId,
    setSelectedGroupId,
    filters,
    setFilters,
    isAllGroupsMode,
    loading: !groupsInitialized || (groupsLoading && groups.length === 0),
    loadingTasks: storeLoading && !isAllGroupsMode,
    getTasksForGroup,
    createGroupOpen,
    setCreateGroupOpen,
    taskCreateDialogOpen,
    setTaskCreateDialogOpen,
    taskCreateTargetGroupId,
    openTaskCreateForGroup,
    selectedTask,
    taskDialogOpen,
    setTaskDialogOpen,
    handleTaskClick,
    inviteTargetGroup,
    openInviteForGroup,
    closeInviteDialog,
    refreshGroups,
    refreshGroupTasks,
  }
}
