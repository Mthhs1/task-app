"use client"

import { Mail } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { InvitationItem } from "@/components/groups/invitation-item"
import { useGroupsStore } from "@/store/groups-store"

export function PendingInvitationsCard() {
  const invitations = useGroupsStore((s) => s.invitations)

  if (invitations.length === 0) return null

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Mail className="size-4 text-primary" />
          Convites pendentes
          <Badge variant="secondary" className="text-xs">
            {invitations.length}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {invitations.map((invitation) => (
          <InvitationItem key={invitation.id} invitation={invitation} />
        ))}
      </CardContent>
    </Card>
  )
}
