"use client"

import { Check, CheckCircle2, ChevronDown, RotateCcw } from "lucide-react"
import type { ITaskWithSubtasks, TaskStatus } from "@meu-projeto/types"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { STATUS_CONFIG } from "@/lib/constants"
import { cn } from "@/lib/utils"

const ALL_STATUSES = Object.keys(STATUS_CONFIG) as TaskStatus[]

type TaskStatusActionProps = {
  task: ITaskWithSubtasks
  onRequestStatusChange: (task: ITaskWithSubtasks, nextStatus: TaskStatus) => void
}

export function TaskStatusAction({
  task,
  onRequestStatusChange,
}: TaskStatusActionProps) {
  const isDone = task.status === "done"
  const quickNextStatus: TaskStatus = isDone ? "todo" : "done"

  return (
    <div
      className="flex shrink-0 items-center gap-1"
      onClick={(e) => e.stopPropagation()}
    >
      <Button
        type="button"
        variant={isDone ? "outline" : "secondary"}
        size="sm"
        className="h-7 gap-1.5 px-2.5 text-xs"
        onClick={() => onRequestStatusChange(task, quickNextStatus)}
      >
        {isDone ? (
          <>
            <RotateCcw className="size-3.5" />
            Reabrir
          </>
        ) : (
          <>
            <CheckCircle2 className="size-3.5" />
            Concluir
          </>
        )}
      </Button>

      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label="Alterar status da tarefa"
          className="h-7 w-7 border border-input bg-background hover:bg-muted"
        >
          <ChevronDown className="size-3.5" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          {ALL_STATUSES.map((status) => {
            const config = STATUS_CONFIG[status]
            const isCurrent = task.status === status
            return (
              <DropdownMenuItem
                key={status}
                disabled={isCurrent}
                onClick={() => onRequestStatusChange(task, status)}
                className="flex items-center justify-between"
              >
                <span className={cn("text-xs font-medium", config.color)}>
                  {config.label}
                </span>
                {isCurrent ? <Check className="size-3.5" /> : null}
              </DropdownMenuItem>
            )
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
