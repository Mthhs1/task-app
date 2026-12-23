"use client"

import type { ITask, ITaskWithSubtasks } from "@meu-projeto/types"
import {
  TaskFormDialog,
  type TaskFormPayload,
} from "@/components/tasks/task-form-dialog"
import { useTasksStore } from "@/store/tasks-store"

type TaskCreateDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  task?: ITask
  onEditComplete?: (updatedTask: ITaskWithSubtasks | null) => void
}

export function TaskCreateDialog({
  open,
  onOpenChange,
  task,
  onEditComplete,
}: TaskCreateDialogProps) {
  const addTask = useTasksStore((s) => s.addTask)
  const updateTask = useTasksStore((s) => s.updateTask)
  const isUpdate = !!task

  async function handleSubmit(payload: TaskFormPayload) {
    if (isUpdate && task) {
      const updated = await updateTask(task.id, payload, task.orgId)
      onEditComplete?.(updated)
      return
    }

    await addTask({
      ...payload,
      status: "todo",
      assigneeId: null,
      milestoneId: null,
      parentId: null,
      orgId: null,
    })
  }

  return (
    <TaskFormDialog
      open={open}
      onOpenChange={onOpenChange}
      title={isUpdate ? "Editar tarefa" : "Nova tarefa"}
      description={
        isUpdate
          ? "Atualize os detalhes da tarefa."
          : "Preencha os detalhes para criar uma nova tarefa."
      }
      submitLabel={isUpdate ? "Salvar alteracoes" : "Criar tarefa"}
      submittingLabel={isUpdate ? "Salvando..." : "Criando..."}
      initialTask={task}
      onSubmitTask={handleSubmit}
    />
  )
}
