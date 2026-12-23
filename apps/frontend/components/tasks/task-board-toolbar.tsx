"use client"

import { Grid, List, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { TaskFiltersDropdown } from "@/components/tasks/task-filters-dropdown"
import type { TaskFilterState } from "@/lib/task-filters"
import { cn } from "@/lib/utils"

type TaskBoardToolbarProps = {
  subtitle: string
  filters: TaskFilterState
  onFiltersChange: (next: TaskFilterState) => void
  viewMode?: "list" | "grid"
  onViewModeChange?: (mode: "list" | "grid") => void
  onCreateClick: () => void
}

export function TaskBoardToolbar({
  subtitle,
  filters,
  onFiltersChange,
  viewMode,
  onViewModeChange,
  onCreateClick,
}: TaskBoardToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <p className="text-muted-foreground">{subtitle}</p>

      <div className="flex items-center gap-2">
        <TaskFiltersDropdown filters={filters} onChange={onFiltersChange} />

        <div className="flex items-center gap-1 rounded-lg border p-1">
          <Button
            variant="ghost"
            size="icon"
            className="size-7 rounded-md"
            onClick={onCreateClick}
            aria-label="Nova tarefa"
          >
            <Plus className="size-4" />
          </Button>
          {viewMode && onViewModeChange ? (
            <>
              <button
                type="button"
                onClick={() => onViewModeChange("list")}
                className={cn(
                  "rounded-md p-1.5 transition-colors",
                  viewMode === "list"
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
                aria-label="Lista"
              >
                <List className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => onViewModeChange("grid")}
                className={cn(
                  "rounded-md p-1.5 transition-colors",
                  viewMode === "grid"
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
                aria-label="Grade"
              >
                <Grid className="size-4" />
              </button>
            </>
          ) : null}
        </div>
      </div>
    </div>
  )
}
