import { Calendar, Clock, User } from "lucide-react"
import type { ITask } from "@meu-projeto/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  formatDate,
  formatDuration,
  formatRelativeTime,
  formatTimeRemaining,
} from "@/lib/format"

type TaskMetadataGridProps = {
  task: ITask
  timeLoggedMinutes?: number
}

export function TaskMetadataGrid({
  task,
  timeLoggedMinutes = 0,
}: TaskMetadataGridProps) {
  const remainingLabel = formatTimeRemaining(
    task.timeEstimateMinutes,
    timeLoggedMinutes,
  )

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm font-medium">
            <Calendar className="size-4" />
            Prazo
          </CardTitle>
        </CardHeader>
        <CardContent>
          {task.dueDate ? (
            <p className="text-sm">
              {formatDate(task.dueDate)}
              <span className="ml-2 text-xs text-muted-foreground">
                ({formatRelativeTime(task.dueDate)})
              </span>
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">Sem prazo definido</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm font-medium">
            <Clock className="size-4" />
            Tempo estimado
          </CardTitle>
        </CardHeader>
        <CardContent>
          {task.timeEstimateMinutes ? (
            <div className="space-y-1">
              <p className="text-sm">{formatDuration(task.timeEstimateMinutes)}</p>
              {remainingLabel ? (
                <p className="text-xs text-muted-foreground">{remainingLabel}</p>
              ) : null}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Sem estimativa</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-sm font-medium">
            <User className="size-4" />
            Autor
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-xs font-medium">
              {task.title.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-medium">Usuário</p>
              <p className="text-xs text-muted-foreground">
                Criado em {formatDate(task.createdAt)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
