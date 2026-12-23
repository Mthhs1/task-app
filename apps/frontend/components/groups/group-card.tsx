"use client"

import { Plus, UserPlus } from "lucide-react"
import type { IMyGroup, ITask } from "@meu-projeto/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TaskList } from "@/components/tasks/task-list"

type GroupCardProps = {
  group: IMyGroup
  tasks: ITask[]
  onCreateTask: (groupId: string) => void
  onInviteMember?: (group: IMyGroup) => void
  onTaskClick?: (task: ITask) => void
}

export function GroupCard({
  group,
  tasks,
  onCreateTask,
  onInviteMember,
  onTaskClick,
}: GroupCardProps) {
  const canInvite = group.role === "owner" || group.role === "admin"

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <CardTitle>{group.name}</CardTitle>
          <div className="flex items-center gap-1">
            {canInvite && onInviteMember ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onInviteMember(group)}
                aria-label={`Convidar usuário para ${group.name}`}
                className="h-8 gap-1.5 text-xs"
              >
                <UserPlus className="size-4" />
                Convidar
              </Button>
            ) : null}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onCreateTask(group.id)}
              aria-label="Nova tarefa no grupo"
            >
              <Plus className="size-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <TaskList
          tasks={tasks}
          viewMode="list"
          onTaskClick={onTaskClick}
          emptyTitle="Não há tarefas neste grupo"
          emptyDescription="Crie a primeira tarefa para começar"
        />
      </CardContent>
    </Card>
  )
}
