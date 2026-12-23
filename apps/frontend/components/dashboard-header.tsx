"use client"

import { useState } from "react"
import { usePathname } from "next/navigation"
import { Menu } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Sidebar } from "@/components/dashboard-sidebar"
import { NotificationBadge } from "@/components/notification-badge"
import { UserMenu } from "@/components/user-menu"

function getHeaderTitle(pathname: string): string {
  if (pathname === "/dashboard") return "Overview"
  if (pathname === "/dashboard/groups") return "Grupos"
  if (pathname === "/dashboard/tasks") return "Tarefas"
  if (pathname.startsWith("/dashboard/tasks/")) return "Detalhes da Tarefa"
  return "Dashboard"
}

export function DashboardHeader() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const title = getHeaderTitle(pathname)

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-border bg-background px-6">
      <div className="flex items-center gap-3">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger
            render={
              <Button variant="ghost" size="icon" className="md:hidden" />
            }
          >
            <Menu className="size-5" />
          </SheetTrigger>
          <SheetContent side="left" className="w-64 p-0">
            <Sidebar />
          </SheetContent>
        </Sheet>

        <h1 className="text-lg font-semibold tracking-tight">{title}</h1>
      </div>

      <div className="ml-auto flex items-center gap-3">
        <NotificationBadge />
        <UserMenu />
      </div>
    </header>
  )
}
