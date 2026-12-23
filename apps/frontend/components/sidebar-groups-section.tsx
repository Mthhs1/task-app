"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"
import { ChevronDown, Users } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { useGroupsStore } from "@/store/groups-store"
import { cn } from "@/lib/utils"

export function SidebarGroupsSection() {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const groups = useGroupsStore((s) => s.groups)
  const loading = useGroupsStore((s) => s.loading)
  const initialized = useGroupsStore((s) => s.initialized)
  const ensureLoaded = useGroupsStore((s) => s.ensureLoaded)

  const [expanded, setExpanded] = useState(true)

  useEffect(() => {
    void ensureLoaded()
  }, [ensureLoaded])

  const activeGroupId =
    pathname === "/dashboard/groups" ? searchParams.get("groupId") : null
  const isGroupsRootActive =
    pathname === "/dashboard/groups" && !activeGroupId

  return (
    <div className="space-y-1">
      <div
        className={cn(
          "flex items-center justify-between rounded-lg transition-colors",
          isGroupsRootActive
            ? "bg-sidebar-accent text-sidebar-accent-foreground"
            : "text-sidebar-foreground hover:bg-sidebar-accent/50",
        )}
      >
        <Link
          href="/dashboard/groups"
          className="flex flex-1 items-center gap-3 px-3 py-2 text-sm font-medium"
        >
          <Users className="size-4 shrink-0" />
          <span>Groups</span>
        </Link>
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          aria-label={expanded ? "Recolher grupos ativos" : "Expandir grupos ativos"}
          className="mr-1.5 flex size-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground"
        >
          <ChevronDown
            className={cn(
              "size-3.5 transition-transform duration-150",
              !expanded && "-rotate-90",
            )}
          />
        </button>
      </div>

      {expanded ? (
        <div className="ml-4 space-y-0.5 border-l border-border pl-2.5">
          {!initialized || (loading && groups.length === 0) ? (
            <div className="space-y-1.5 py-1">
              <Skeleton className="h-6 w-36" />
              <Skeleton className="h-6 w-28" />
            </div>
          ) : groups.length === 0 ? (
            <p className="px-2 py-1 text-xs text-muted-foreground">
              Nenhum grupo ativo
            </p>
          ) : (
            groups.map((group) => {
              const isGroupActive = activeGroupId === group.id
              return (
                <Link
                  key={group.id}
                  href={`/dashboard/groups?groupId=${encodeURIComponent(group.id)}`}
                  className={cn(
                    "flex items-center justify-between gap-2 rounded-md px-2 py-1.5 text-xs font-medium transition-colors",
                    isGroupActive
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-muted-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-foreground",
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      className={cn(
                        "size-1.5 shrink-0 rounded-full",
                        isGroupActive ? "bg-primary" : "bg-emerald-500",
                      )}
                    />
                    <span className="truncate">{group.name}</span>
                  </span>
                  {group.taskCount > 0 ? (
                    <span className="shrink-0 rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                      {group.taskCount}
                    </span>
                  ) : null}
                </Link>
              )
            })
          )}
        </div>
      ) : null}
    </div>
  )
}
