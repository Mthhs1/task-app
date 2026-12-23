"use client"

import { useState } from "react"
import type { ITaskWithSubtasks, TaskStatus } from "@meu-projeto/types"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { EmptyState } from "@/components/shared/empty-state"
import { TaskExpandableItem } from "@/components/tasks/task-expandable-item"
import { STATUS_CONFIG } from "@/lib/constants"
import { useTasksStore } from "@/store/tasks-store"

type PendingStatusChange = {
  task: ITaskWithSubtasks
  nextStatus: TaskStatus
}

type TaskExpandableListProps = {
  tasks: ITaskWithSubtasks[]
}

export function TaskExpandableList({ tasks }: TaskExpandableListProps) {
  const updateTask = useTasksStore((s) => s.updateTask)
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set())
  const [pendingChange, setPendingChange] =
    useState<PendingStatusChange | null>(null)
  const [updating, setUpdating] = useState(false)

  function toggleExpand(taskId: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev)
      if (next.has(taskId)) {
        next.delete(taskId)
      } else {
        next.add(taskId)
      }
      return next
    })
  }

  async function handleConfirmStatusChange() {
    if (!pendingChange) return

    setUpdating(true)
    await updateTask(pendingChange.task.id, { status: pendingChange.nextStatus })
    setUpdating(false)
    setPendingChange(null)
  }

  if (tasks.length === 0) {
    return <EmptyState title="Nenhuma tarefa encontrada." className="py-12" />
  }

  const nextStatusLabel = pendingChange
    ? STATUS_CONFIG[pendingChange.nextStatus].label
    : ""
  const currentStatusLabel = pendingChange
    ? STATUS_CONFIG[pendingChange.task.status].label
    : ""

  return (
    <>
      <div className="flex flex-col gap-2">
        {tasks.map((task) => (
          <TaskExpandableItem
            key={task.id}
            task={task}
            expanded={expandedIds.has(task.id)}
            onToggleExpand={toggleExpand}
            onRequestStatusChange={(targetTask, nextStatus) =>
              setPendingChange({ task: targetTask, nextStatus })
            }
          />
        ))}
      </div>

      <ConfirmDialog
        open={!!pendingChange}
        onOpenChange={(open) => {
          if (!open && !updating) setPendingChange(null)
        }}
        title={
          pendingChange?.nextStatus === "done"
            ? "Concluir tarefa?"
            : "Alterar status da tarefa?"
        }
        description={
          pendingChange
            ? `Deseja alterar o status de "${pendingChange.task.title}" de "${currentStatusLabel}" para "${nextStatusLabel}"?`
            : ""
        }
        confirmLabel={
          pendingChange?.nextStatus === "done" ? "Concluir" : "Confirmar"
        }
        loadingLabel="Atualizando..."
        loading={updating}
        onConfirm={handleConfirmStatusChange}
      />
    </>
  )
}
