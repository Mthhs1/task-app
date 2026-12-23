"use client"

import { useEffect } from "react"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { set } from "date-fns"
import type { ITask, Priority } from "@meu-projeto/types"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { DateTimePicker } from "@/components/shared/date-time-picker"
import { FormField } from "@/components/shared/form-field"
import { PrioritySelect } from "@/components/tasks/priority-select"

const taskFormSchema = z.object({
  title: z
    .string()
    .transform((v) => v.trim())
    .pipe(z.string().min(3, "O título precisa ter pelo menos 3 caracteres")),
  description: z.string(),
  priority: z.enum(["low", "medium", "high", "urgent"]),
  dueDate: z.date().optional(),
  dueTime: z.string().optional(),
  timeEstimate: z
    .string()
    .regex(/^\d*$/, "Apenas números são permitidos")
    .optional(),
})

type TaskFormValues = z.infer<typeof taskFormSchema>

export type TaskFormPayload = {
  title: string
  description: string | null
  priority: Priority
  dueDate: Date | null
  timeEstimateMinutes: number | null
}

type TaskFormDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  submitLabel: string
  submittingLabel: string
  initialTask?: ITask
  headerFields?: React.ReactNode
  onSubmitTask: (payload: TaskFormPayload) => Promise<boolean | void>
}

const DEFAULT_VALUES: TaskFormValues = {
  title: "",
  description: "",
  priority: "medium",
  dueDate: undefined,
  dueTime: "08:00",
  timeEstimate: "",
}

function toFormValues(task?: ITask): TaskFormValues {
  if (!task) return DEFAULT_VALUES

  const due = task.dueDate ? new Date(task.dueDate) : undefined
  return {
    title: task.title,
    description: task.description || "",
    priority: task.priority,
    dueDate: due,
    dueTime: due
      ? `${String(due.getHours()).padStart(2, "0")}:${String(due.getMinutes()).padStart(2, "0")}`
      : "08:00",
    timeEstimate: task.timeEstimateMinutes ? String(task.timeEstimateMinutes) : "",
  }
}

export function TaskFormDialog({
  open,
  onOpenChange,
  title,
  description,
  submitLabel,
  submittingLabel,
  initialTask,
  headerFields,
  onSubmitTask,
}: TaskFormDialogProps) {
  const {
    register,
    handleSubmit,
    setValue,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: DEFAULT_VALUES,
  })

  useEffect(() => {
    if (open) {
      reset(toFormValues(initialTask))
    }
  }, [open, initialTask, reset])

  const priority = useWatch({ control, name: "priority" })
  const dueDate = useWatch({ control, name: "dueDate" })
  const dueTime = useWatch({ control, name: "dueTime" })

  async function onSubmit(data: TaskFormValues) {
    let resolvedDueDate: Date | null = data.dueDate ?? null
    if (resolvedDueDate && data.dueTime) {
      const [hours, minutes] = data.dueTime.split(":").map(Number)
      resolvedDueDate = set(resolvedDueDate, { hours, minutes })
    }

    const shouldClose = await onSubmitTask({
      title: data.title,
      description: data.description.trim() || null,
      priority: data.priority,
      dueDate: resolvedDueDate,
      timeEstimateMinutes: data.timeEstimate
        ? parseInt(data.timeEstimate, 10)
        : null,
    })

    if (shouldClose !== false) {
      reset(DEFAULT_VALUES)
      onOpenChange(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) reset(DEFAULT_VALUES)
        onOpenChange(next)
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          {headerFields}

          <FormField label="Titulo" htmlFor="title" error={errors.title?.message}>
            <Input
              id="title"
              {...register("title")}
              placeholder="Ex: Revisar documentacao"
            />
          </FormField>

          <FormField
            label="Descricao"
            htmlFor="description"
            error={errors.description?.message}
          >
            <Textarea
              id="description"
              {...register("description")}
              placeholder="Detalhes opcionais..."
              rows={3}
            />
          </FormField>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Prioridade" error={errors.priority?.message}>
              <PrioritySelect
                value={priority}
                onChange={(v) => setValue("priority", v)}
              />
            </FormField>

            <FormField label="Prazo">
              <DateTimePicker
                date={dueDate}
                onDateChange={(date) => setValue("dueDate", date)}
                time={dueTime}
                onTimeChange={(time) => setValue("dueTime", time)}
              />
            </FormField>
          </div>

          <FormField
            label="Tempo estimado (minutos)"
            htmlFor="timeEstimate"
            error={errors.timeEstimate?.message}
          >
            <Input
              id="timeEstimate"
              type="number"
              min={0}
              {...register("timeEstimate")}
              placeholder="Ex: 60"
            />
          </FormField>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? submittingLabel : submitLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
