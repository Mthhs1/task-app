"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { AlertCircle, CheckCircle2 } from "lucide-react"
import { toast } from "sonner"
import type { IMyGroup } from "@meu-projeto/types"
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
import { FormField } from "@/components/shared/form-field"
import { groupApi } from "@/lib/api"
import { extractErrorMessage } from "@/lib/api/errors"
import { cn } from "@/lib/utils"

const inviteFormSchema = z.object({
  username: z
    .string()
    .transform((v) => v.trim().replace(/^@/, "").toLowerCase())
    .pipe(z.string().min(1, "Digite o username do usuário")),
})

type InviteFormData = z.infer<typeof inviteFormSchema>

type InviteFeedback = {
  status: "success" | "error"
  message: string
}

type InviteByUsernameDialogProps = {
  group: IMyGroup | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function InviteByUsernameDialog({
  group,
  open,
  onOpenChange,
}: InviteByUsernameDialogProps) {
  const [feedback, setFeedback] = useState<InviteFeedback | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<InviteFormData>({
    resolver: zodResolver(inviteFormSchema),
    defaultValues: { username: "" },
  })

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      reset()
      setFeedback(null)
    }
    onOpenChange(nextOpen)
  }

  async function onSubmit(data: InviteFormData) {
    if (!group) return

    setFeedback(null)
    const result = await groupApi.inviteByUsername(group.id, {
      username: data.username,
      role: "member",
    })

    if (result.error) {
      const message =
        extractErrorMessage(result.error.body) ??
        "Não foi possível enviar o convite."
      setFeedback({ status: "error", message })
      toast.error(message)
      return
    }

    const successMessage =
      result.data.message || `Convite enviado para @${data.username}!`
    setFeedback({ status: "success", message: successMessage })
    toast.success(successMessage)
    reset()
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {group ? `Convidar para ${group.name}` : "Convidar membro"}
          </DialogTitle>
          <DialogDescription>
            Digite o username exato do usuário que você deseja convidar para este
            grupo.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <FormField
            label="Username"
            htmlFor="invite-username"
            error={errors.username?.message}
          >
            <Input
              id="invite-username"
              {...register("username")}
              placeholder="ex: joao_silva"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              aria-invalid={!!errors.username}
            />
          </FormField>

          {feedback ? (
            <div
              role="status"
              aria-live="polite"
              className={cn(
                "flex items-start gap-2.5 rounded-lg border p-3 text-sm",
                feedback.status === "success"
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                  : "border-destructive/30 bg-destructive/10 text-destructive",
              )}
            >
              {feedback.status === "success" ? (
                <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
              ) : (
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
              )}
              <div>
                <p className="font-medium">
                  {feedback.status === "success"
                    ? "Convite enviado com sucesso"
                    : "Não foi possível enviar o convite"}
                </p>
                <p className="mt-0.5 text-xs opacity-90">{feedback.message}</p>
              </div>
            </div>
          ) : null}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
            >
              Fechar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Enviando..." : "Enviar convite"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
