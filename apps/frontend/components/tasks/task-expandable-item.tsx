"use client"

import Link from "next/link"
import {
  Calendar,
  ChevronRight,
  ExternalLink,
  ListTodo,
} from "lucide-react"
import type { ITaskWithSubtasks, TaskStatus } from "@meu-projeto/types"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import {
  getPriorityDotClass,
  PriorityBadge,
  StatusBadge,
  TimeEstimateDisplay,
} from "@/components/tasks/task-shared"
import { TaskStatusAction } from "@/components/tasks/task-status-action"
import { formatDate } from "@/lib/format"
import { cn } from "@/lib/utils"

type TaskExpandableItemProps = {
  task: ITaskWithSubtasks
  expanded: boolean
  onToggleExpand: (taskId: string) => void
  onRequestStatusChange: (task: ITaskWithSubtasks, nextStatus: TaskStatus) => void
}

export function TaskExpandableItem({
  task,
  expanded,
  onToggleExpand,
  onRequestStatusChange,
}: TaskExpandableItemProps) {
  const subtasks = task.subtasks ?? []
  const completedSubtasks = subtasks.filter((s) => s.status === "done").length
  const isDone = task.status === "done"

  return (
    <Card className="overflow-hidden transition-shadow hover:ring-1 hover:ring-ring/50">
      <CardContent className="p-0">
        <div
          role="button"
          tabIndex={0}
          aria-expanded={expanded}
          onClick={() => onToggleExpand(task.id)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault()
              onToggleExpand(task.id)
            }
          }}
          className="flex cursor-pointer flex-wrap items-center gap-3 p-4"
        >
          <ChevronRight
            className={cn(
              "size-4 shrink-0 text-muted-foreground transition-transform duration-150",
              expanded && "rotate-90",
            )}
          />

          <div className={getPriorityDotClass(task)} />

          <h3
            className={cn(
              "min-w-0 flex-1 truncate text-sm font-medium",
              isDone && "text-muted-foreground line-through",
            )}
          >
            {task.title}
          </h3>

          <div className="flex flex-wrap items-center gap-2">
            {subtasks.length > 0 ? (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <ListTodo className="size-3.5" />
                {completedSubtasks}/{subtasks.length}
              </span>
            ) : null}

            {task.dueDate ? (
              <span className="hidden items-center gap-1 text-xs text-muted-foreground sm:flex">
                <Calendar className="size-3" />
                {formatDate(task.dueDate)}
              </span>
            ) : null}

            <TimeEstimateDisplay minutes={task.timeEstimateMinutes} />
            <PriorityBadge priority={task.priority} />
            <StatusBadge status={task.status} />
            <TaskStatusAction
              task={task}
              onRequestStatusChange={onRequestStatusChange}
            />
          </div>
        </div>

        {expanded ? (
          <div className="border-t bg-muted/20 px-4 py-3">
            <div className="space-y-3 pl-7">
              <div>
                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  Descrição
                </p>
                <p className="mt-1 text-sm text-foreground/90">
                  {task.description ? (
                    task.description
                  ) : (
                    <span className="italic text-muted-foreground">
                      Sem descrição.
                    </span>
                  )}
                </p>
              </div>

              <Separator />

              <div>
                <div className="flex items-center justify-between">
                  <p className="flex items-center gap-1.5 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                    <ListTodo className="size-3.5" />
                    Subtarefas
                    {subtasks.length > 0
                      ? ` (${completedSubtasks}/${subtasks.length})`
                      : ""}
                  </p>
                </div>

                {subtasks.length === 0 ? (
                  <p className="mt-1.5 text-sm italic text-muted-foreground">
                    Nenhuma subtarefa vinculada.
                  </p>
                ) : (
                  <ul className="mt-2 space-y-1.5">
                    {subtasks.map((subtask) => (
                      <li
                        key={subtask.id}
                        className="flex items-center justify-between gap-3 rounded-md border bg-background px-3 py-2 text-sm"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <div className={getPriorityDotClass(subtask)} />
                          <span
                            className={cn(
                              "truncate",
                              subtask.status === "done" &&
                                "text-muted-foreground line-through",
                            )}
                          >
                            {subtask.title}
                          </span>
                        </div>
                        <StatusBadge status={subtask.status} variant="outline" />
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="flex justify-end pt-1">
                <Link
                  href={`/dashboard/tasks/${task.id}`}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
                >
                  <ExternalLink className="size-3.5" />
                  Ver detalhes completos
                </Link>
              </div>
            </div>
          </div>
        ) : null}
      </CardContent>
    </Card>
  )
}
