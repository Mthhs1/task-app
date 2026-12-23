"use client"

import type { ITask } from "@meu-projeto/types"
import { TaskBoardView } from "@/components/tasks/task-board-view"

interface DashboardContentProps {
  initialTasks: ITask[]
}

export function DashboardContent({ initialTasks }: DashboardContentProps) {
  return <TaskBoardView subtitle="Minhas tarefas" initialTasks={initialTasks} />
}
