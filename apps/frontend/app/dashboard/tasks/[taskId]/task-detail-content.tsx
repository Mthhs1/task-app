"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import type { ITaskWithSubtasks } from "@meu-projeto/types"
import { Separator } from "@/components/ui/separator"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { TaskCreateDialog } from "@/components/tasks/task-create-dialog"
import { TaskDetailHeader } from "@/components/tasks/task-detail-header"
import { TaskDetailSections } from "@/components/tasks/task-detail-sections"
import { TaskMetadataGrid } from "@/components/tasks/task-metadata-grid"
import { useTasksStore } from "@/store/tasks-store"

export function TaskDetailContent({ task }: { task: ITaskWithSubtasks }) {
  const router = useRouter()
  const removeTask = useTasksStore((s) => s.removeTask)
  const storeTask = useTasksStore((s) => s.tasks.find((t) => t.id === task.id))

  const [localTask, setLocalTask] = useState<ITaskWithSubtasks>(task)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const resolvedTask = storeTask ?? localTask

  async function handleDelete() {
    setDeleting(true)
    await removeTask(resolvedTask.id, resolvedTask.orgId)
    setDeleting(false)
    setDeleteDialogOpen(false)
    router.push(
      resolvedTask.orgId
        ? `/dashboard/groups?groupId=${encodeURIComponent(resolvedTask.orgId)}`
        : "/dashboard/tasks",
    )
  }

  return (
    <div className="flex flex-col gap-6 p-6">
      <TaskDetailHeader
        task={resolvedTask}
        onEditClick={() => setEditDialogOpen(true)}
        onDeleteClick={() => setDeleteDialogOpen(true)}
      />

      <TaskMetadataGrid task={resolvedTask} />

      <Separator />

      <TaskDetailSections task={resolvedTask} />

      <ConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Excluir tarefa?"
        description="Essa ação não pode ser desfeita. A tarefa será permanentemente removida."
        confirmLabel="Excluir"
        loadingLabel="Excluindo..."
        loading={deleting}
        onConfirm={handleDelete}
      />

      <TaskCreateDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        task={resolvedTask}
        onEditComplete={(updated) => {
          if (updated) {
            setLocalTask((prev) => ({ ...prev, ...updated }))
          }
          setEditDialogOpen(false)
        }}
      />
    </div>
  )
}
