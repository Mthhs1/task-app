"use client"

import { useState } from "react"
import type { IMyGroup } from "@meu-projeto/types"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { FormField } from "@/components/shared/form-field"
import {
  TaskFormDialog,
  type TaskFormPayload,
} from "@/components/tasks/task-form-dialog"
import { useTasksStore } from "@/store/tasks-store"

type GroupTaskCreateDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  groups: IMyGroup[]
  defaultGroupId?: string
  onSuccess?: (groupId: string) => void
}

export function GroupTaskCreateDialog({
  open,
  onOpenChange,
  groups,
  defaultGroupId,
  onSuccess,
}: GroupTaskCreateDialogProps) {
  const addTask = useTasksStore((s) => s.addTask)
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null)
  const [groupError, setGroupError] = useState<string | undefined>()

  const groupId = selectedGroupId ?? defaultGroupId ?? ""

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      setSelectedGroupId(null)
      setGroupError(undefined)
    }
    onOpenChange(nextOpen)
  }

  async function handleSubmit(payload: TaskFormPayload) {
    if (!groupId) {
      setGroupError("Selecione um grupo")
      return false
    }

    await addTask({
      ...payload,
      status: "todo",
      assigneeId: null,
      milestoneId: null,
      parentId: null,
      orgId: groupId,
    })

    setSelectedGroupId(null)
    setGroupError(undefined)
    onSuccess?.(groupId)
  }

  const selectedGroupName =
    groups.find((g) => g.id === groupId)?.name ?? "Selecionar grupo"

  return (
    <TaskFormDialog
      open={open}
      onOpenChange={handleOpenChange}
      title="Nova tarefa do grupo"
      description="Preencha os detalhes para criar uma nova tarefa no grupo selecionado."
      submitLabel="Criar tarefa"
      submittingLabel="Criando..."
      onSubmitTask={handleSubmit}
      headerFields={
        <FormField label="Grupo" error={groupError}>
          <Select
            value={groupId}
            onValueChange={(value) => {
              if (!value) return
              setSelectedGroupId(value)
              setGroupError(undefined)
            }}
          >
            <SelectTrigger>
              <SelectValue>{selectedGroupName}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {groups.map((group) => (
                <SelectItem key={group.id} value={group.id}>
                  {group.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormField>
      }
    />
  )
}
