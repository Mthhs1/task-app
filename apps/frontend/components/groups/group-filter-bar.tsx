"use client"

import { Plus } from "lucide-react"
import type { IMyGroup } from "@meu-projeto/types"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { TaskFiltersDropdown } from "@/components/tasks/task-filters-dropdown"
import type { TaskFilterState } from "@/lib/task-filters"

type GroupFilterBarProps = {
  groups: IMyGroup[]
  selectedGroupId: string | null
  onSelectGroup: (groupId: string | null) => void
  filters: TaskFilterState
  onFiltersChange: (next: TaskFilterState) => void
  onCreateGroupClick: () => void
}

export function GroupFilterBar({
  groups,
  selectedGroupId,
  onSelectGroup,
  filters,
  onFiltersChange,
  onCreateGroupClick,
}: GroupFilterBarProps) {
  const selectedGroup = selectedGroupId
    ? groups.find((g) => g.id === selectedGroupId)
    : null

  const triggerLabel = selectedGroup
    ? `${selectedGroup.name}${selectedGroup.taskCount > 0 ? ` (${selectedGroup.taskCount})` : ""}`
    : "Todos"

  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground">Grupo:</span>
        <Select
          value={selectedGroupId ?? "all"}
          onValueChange={(value) => {
            onSelectGroup(!value || value === "all" ? null : value)
          }}
        >
          <SelectTrigger className="w-[220px]">
            <SelectValue>{triggerLabel}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            {groups.map((group) => (
              <SelectItem key={group.id} value={group.id}>
                {group.name}
                {group.taskCount > 0 ? (
                  <span className="ml-1 text-xs opacity-60">
                    ({group.taskCount})
                  </span>
                ) : null}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-2">
        <TaskFiltersDropdown filters={filters} onChange={onFiltersChange} />

        <Button
          variant="outline"
          size="sm"
          onClick={onCreateGroupClick}
          className="h-9 shrink-0"
        >
          <Plus className="mr-1 size-4" />
          Novo grupo
        </Button>
      </div>
    </div>
  )
}
