"use client"

import { useState } from "react"
import { Check, Users, X } from "lucide-react"
import { toast } from "sonner"
import type { IPendingInvitation } from "@meu-projeto/types"
import { Button } from "@/components/ui/button"
import { formatRelativeTime } from "@/lib/format"
import { useGroupsStore } from "@/store/groups-store"

type InvitationItemProps = {
  invitation: IPendingInvitation
}

export function InvitationItem({ invitation }: InvitationItemProps) {
  const acceptInvitation = useGroupsStore((s) => s.acceptInvitation)
  const rejectInvitation = useGroupsStore((s) => s.rejectInvitation)
  const [pendingAction, setPendingAction] = useState<"accept" | "reject" | null>(
    null,
  )

  const inviterLabel = invitation.inviterUsername
    ? `@${invitation.inviterUsername}`
    : invitation.inviterName

  async function handleAccept() {
    setPendingAction("accept")
    const result = await acceptInvitation(invitation.id)
    setPendingAction(null)

    if (result.ok) {
      toast.success(result.message)
    } else {
      toast.error(result.message)
    }
  }

  async function handleReject() {
    setPendingAction("reject")
    const result = await rejectInvitation(invitation.id)
    setPendingAction(null)

    if (result.ok) {
      toast.success(result.message)
    } else {
      toast.error(result.message)
    }
  }

  return (
    <div className="flex flex-col gap-2.5 rounded-lg border bg-background p-3">
      <div className="flex items-start gap-2.5">
        <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Users className="size-4" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">
            {invitation.organizationName}
          </p>
          <p className="text-xs text-muted-foreground">
            Convidado por {inviterLabel} ·{" "}
            {formatRelativeTime(invitation.createdAt)}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-7 gap-1 px-2.5 text-xs"
          disabled={pendingAction !== null}
          onClick={handleReject}
        >
          <X className="size-3.5" />
          {pendingAction === "reject" ? "Recusando..." : "Recusar"}
        </Button>
        <Button
          type="button"
          size="sm"
          className="h-7 gap-1 px-2.5 text-xs"
          disabled={pendingAction !== null}
          onClick={handleAccept}
        >
          <Check className="size-3.5" />
          {pendingAction === "accept" ? "Aceitando..." : "Aceitar"}
        </Button>
      </div>
    </div>
  )
}
