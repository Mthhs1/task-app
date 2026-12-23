"use client"

import type { ITask } from "@meu-projeto/types"
import { Skeleton } from "@/components/ui/skeleton"
import { TaskBoardToolbar } from "@/components/tasks/task-board-toolbar"
import { TaskCreateDialog } from "@/components/tasks/task-create-dialog"
import { TaskDialog } from "@/components/tasks/task-dialog"
import { TaskList } from "@/components/tasks/task-list"
import { useTaskBoard } from "@/hooks/use-task-board"

type TaskBoardViewProps = {
  subtitle: string
  initialTasks: ITask[]
}

export function TaskBoardView({ subtitle, initialTasks }: TaskBoardViewProps) {
  const {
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
  } = useTaskBoard(initialTasks)

  return (
    <div className="flex flex-col gap-6 p-6">
      <TaskBoardToolbar
        subtitle={subtitle}
        filters={filters}
        onFiltersChange={setFilters}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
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
        <TaskList
          tasks={sortedTasks}
          viewMode={viewMode}
          onTaskClick={handleTaskClick}
        />
      )}

      <TaskDialog
        task={selectedTask}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />

      <TaskCreateDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
      />
    </div>
  )
}
