"use client"

import type { ITaskWithSubtasks } from "@meu-projeto/types"
import { Skeleton } from "@/components/ui/skeleton"
import { TaskBoardToolbar } from "@/components/tasks/task-board-toolbar"
import { TaskCreateDialog } from "@/components/tasks/task-create-dialog"
import { TaskExpandableList } from "@/components/tasks/task-expandable-list"
import { useTaskBoard } from "@/hooks/use-task-board"

interface TasksContentProps {
  initialTasks: ITaskWithSubtasks[]
}

export function TasksContent({ initialTasks }: TasksContentProps) {
  const {
    filters,
    setFilters,
    sortedTasks,
    createDialogOpen,
    setCreateDialogOpen,
    syncing,
    loading,
  } = useTaskBoard(initialTasks)

  return (
    <div className="flex flex-col gap-6 p-6">
      <TaskBoardToolbar
        subtitle="Expanda uma tarefa para ver descrição, subtarefas e alterar o status"
        filters={filters}
        onFiltersChange={setFilters}
        onCreateClick={() => setCreateDialogOpen(true)}
      />

      {syncing ? (
        <div className="flex flex-col items-center justify-center gap-3 py-12">
          <Skeleton className="h-4 w-48" />
          <p className="text-sm text-muted-foreground">Sincronizando tarefas...</p>
        </div>
      ) : loading ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          Carregando tarefas...
        </p>
      ) : (
        <TaskExpandableList tasks={sortedTasks} />
      )}

      <TaskCreateDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
      />
    </div>
  )
}
