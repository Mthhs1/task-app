"use client"

import Link from "next/link"
import { ArrowLeft, MoreVertical, Pencil, Trash2 } from "lucide-react"
import type { ITask } from "@meu-projeto/types"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { PriorityBadge, StatusBadge } from "@/components/tasks/task-shared"

type TaskDetailHeaderProps = {
  task: ITask
  onEditClick: () => void
  onDeleteClick: () => void
}

export function TaskDetailHeader({
  task,
  onEditClick,
  onDeleteClick,
}: TaskDetailHeaderProps) {
  const backHref = task.orgId
    ? `/dashboard/groups?groupId=${encodeURIComponent(task.orgId)}`
    : "/dashboard/tasks"

  return (
    <>
      <Link
        href={backHref}
        className="inline-flex h-7 w-fit shrink-0 items-center justify-center gap-1 rounded-lg border border-transparent bg-clip-padding px-2.5 text-[0.8rem] font-medium whitespace-nowrap transition-all outline-none select-none hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50 [&_svg:not([class*='size-'])]:size-3.5"
      >
        <ArrowLeft className="size-4" />
        Voltar
      </Link>

      <div>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{task.title}</h1>
            {task.description ? (
              <p className="mt-2 text-muted-foreground">{task.description}</p>
            ) : null}
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md hover:bg-muted">
              <MoreVertical className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
              <DropdownMenuItem onClick={onEditClick}>
                <Pencil className="mr-2 size-4" />
                Editar tarefa
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-destructive focus:text-destructive"
                onClick={onDeleteClick}
              >
                <Trash2 className="mr-2 size-4" />
                Excluir tarefa
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="mt-3 flex items-center gap-2">
          <PriorityBadge priority={task.priority} />
          <StatusBadge status={task.status} variant="outline" />
        </div>
      </div>
    </>
  )
}
