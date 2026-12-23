"use client"

import { Suspense } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  Calendar,
  CheckSquare,
  CircleHelp,
  LayoutDashboard,
  Settings,
  Users,
} from "lucide-react"
import { SidebarGroupsSection } from "@/components/sidebar-groups-section"
import { cn } from "@/lib/utils"

const topNavItems = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
]

const bottomNavItems = [
  { href: "/dashboard/tasks", label: "Tasks", icon: CheckSquare },
  { href: "/dashboard/calendar", label: "Calendar", icon: Calendar },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
]

function isNavItemActive(pathname: string, href: string) {
  if (href === "/dashboard") return pathname === "/dashboard"
  return pathname === href || pathname.startsWith(href + "/")
}

function SidebarGroupsFallback() {
  return (
    <Link
      href="/dashboard/groups"
      className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent/50"
    >
      <Users className="size-4" />
      Groups
    </Link>
  )
}

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="flex w-64 flex-col border-r border-border bg-sidebar">
      <div className="flex h-16 items-center border-b border-border px-6">
        <Link href="/" className="text-lg font-bold tracking-tight">
          TaskApp
        </Link>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-4">
        {topNavItems.map((item) => {
          const Icon = item.icon
          const isActive = isNavItemActive(pathname, item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent/50",
              )}
            >
              <Icon className="size-4" />
              {item.label}
            </Link>
          )
        })}

        <Suspense fallback={<SidebarGroupsFallback />}>
          <SidebarGroupsSection />
        </Suspense>

        {bottomNavItems.map((item) => {
          const Icon = item.icon
          const isActive = isNavItemActive(pathname, item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent/50",
              )}
            >
              <Icon className="size-4" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="border-t border-border p-4">
        <Link
          href="/help"
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent/50"
        >
          <CircleHelp className="size-4" />
          Help Center
        </Link>
      </div>
    </aside>
  )
}
