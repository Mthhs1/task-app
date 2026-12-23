"use client"

import Link from "next/link"
import { Calendar, ExternalLink } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import { formatRelativeTime } from "@/lib/format"
import {
  PriorityBadge,
  StatusBadge,
  TimeEstimateDisplay,
} from "@/components/tasks/task-shared"
import type { ITask } from "@meu-projeto/types"

type TaskDialogProps = {
  task: ITask | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

function DueDateDisplay({
  dueDate,
  isDone,
}: {
  dueDate: Date | string | null
  isDone: boolean
}) {
  if (!dueDate) return null

  const parsedDate = typeof dueDate === "string" ? new Date(dueDate) : dueDate
  const isOverdue = !isDone && parsedDate < new Date()

  return (
    <span
      className={cn(
        "flex items-center gap-1.5 text-sm",
        isOverdue ? "text-red-600" : "text-muted-foreground",
      )}
    >
      <Calendar className="size-4" />
      {formatRelativeTime(parsedDate)}
    </span>
  )
}

export function TaskDialog({ task, open, onOpenChange }: TaskDialogProps) {
  if (!task) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg">{task.title}</DialogTitle>
          {task.description ? (
            <DialogDescription className="mt-1 text-sm leading-relaxed">
              {task.description}
            </DialogDescription>
          ) : null}
          <div className="mt-2 flex items-center gap-2">
            <PriorityBadge priority={task.priority} />
            <StatusBadge status={task.status} />
          </div>
        </DialogHeader>

        <div className="flex flex-col gap-3 py-2">
          <DueDateDisplay
            dueDate={task.dueDate}
            isDone={task.status === "done"}
          />
          <TimeEstimateDisplay minutes={task.timeEstimateMinutes} />
        </div>

        <DialogFooter>
          <Link
            href={`/dashboard/tasks/${task.id}`}
            className="inline-flex h-8 w-full shrink-0 items-center justify-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-sm font-medium whitespace-nowrap transition-all outline-none select-none hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground sm:w-auto dark:border-input dark:bg-input/30 dark:hover:bg-input/50"
          >
            <ExternalLink className="size-4" />
            Ver detalhes completos
          </Link>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
