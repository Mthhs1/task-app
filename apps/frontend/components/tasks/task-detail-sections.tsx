import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { ListTodo, MessageSquare, Timer } from "lucide-react"
import type { ITask } from "@meu-projeto/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { EmptyState } from "@/components/shared/empty-state"

function formatDateTime(value: Date | string) {
  const date = typeof value === "string" ? new Date(value) : value
  return format(date, "dd 'de' MMMM 'de' yyyy 'às' HH:mm", { locale: ptBR })
}

type TaskDetailSectionsProps = {
  task: ITask
}

export function TaskDetailSections({ task }: TaskDetailSectionsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <MessageSquare className="size-4" />
              Comentários
            </CardTitle>
          </CardHeader>
          <CardContent>
            <EmptyState
              title="Nenhum comentário ainda."
              className="py-4 text-sm"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ListTodo className="size-4" />
              Subtarefas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <EmptyState
              title="Nenhuma subtarefa adicionada."
              className="py-4 text-sm"
            />
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Timer className="size-4" />
              Registros de tempo
            </CardTitle>
          </CardHeader>
          <CardContent>
            <EmptyState
              title="Nenhum registro de tempo."
              className="py-4 text-sm"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Informações</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-xs text-muted-foreground">Criado em</p>
              <p className="text-sm">{formatDateTime(task.createdAt)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Atualizado em</p>
              <p className="text-sm">{formatDateTime(task.updatedAt)}</p>
            </div>
            {task.completedAt ? (
              <div>
                <p className="text-xs text-muted-foreground">Concluída em</p>
                <p className="text-sm">{formatDateTime(task.completedAt)}</p>
              </div>
            ) : null}
            <div>
              <p className="text-xs text-muted-foreground">ID</p>
              <p className="font-mono text-sm">{task.id}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
