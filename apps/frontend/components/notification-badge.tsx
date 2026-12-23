"use client"

import { useEffect } from "react"
import { Bell } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import { InvitationItem } from "@/components/groups/invitation-item"
import { useGroupsStore } from "@/store/groups-store"

export function NotificationBadge() {
  const invitations = useGroupsStore((s) => s.invitations)
  const ensureLoaded = useGroupsStore((s) => s.ensureLoaded)
  const refreshInvitations = useGroupsStore((s) => s.refreshInvitations)

  useEffect(() => {
    void ensureLoaded()
  }, [ensureLoaded])

  const unreadCount = invitations.length

  return (
    <Popover
      onOpenChange={(open) => {
        if (open) void refreshInvitations()
      }}
    >
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="relative"
            aria-label="Notificações"
          >
            <Bell className="size-5" />
            {unreadCount > 0 ? (
              <span className="absolute top-1 right-1 flex size-4 items-center justify-center rounded-full bg-destructive text-[10px] font-medium text-destructive-foreground">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            ) : null}
          </Button>
        }
      />

      <PopoverContent align="end" className="w-80 p-3">
        <PopoverHeader className="border-b pb-2">
          <PopoverTitle>Notificações</PopoverTitle>
          <PopoverDescription className="text-xs">
            {unreadCount > 0
              ? `Você tem ${unreadCount} ${unreadCount === 1 ? "convite pendente" : "convites pendentes"}.`
              : "Nenhuma notificação pendente."}
          </PopoverDescription>
        </PopoverHeader>

        {unreadCount > 0 ? (
          <div className="max-h-80 space-y-2 overflow-y-auto pt-1">
            {invitations.map((invitation) => (
              <InvitationItem key={invitation.id} invitation={invitation} />
            ))}
          </div>
        ) : null}
      </PopoverContent>
    </Popover>
  )
}
