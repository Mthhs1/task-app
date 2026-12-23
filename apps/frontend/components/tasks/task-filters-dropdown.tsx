"use client"

import {
  CalendarCheck2,
  CalendarPlus,
  CircleDot,
  Flag,
  SlidersHorizontal,
  X,
} from "lucide-react"
import type { Priority, TaskStatus } from "@meu-projeto/types"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { PRIORITY_CONFIG, STATUS_CONFIG } from "@/lib/constants"
import {
  COMPLETED_DATE_OPTIONS,
  countActiveTaskFilters,
  CREATED_DATE_OPTIONS,
  INITIAL_TASK_FILTERS,
  type CompletionDateFilterPreset,
  type DateFilterPreset,
  type TaskFilterState,
} from "@/lib/task-filters"
import { cn } from "@/lib/utils"

const STATUS_OPTIONS = Object.keys(STATUS_CONFIG) as TaskStatus[]
const PRIORITY_OPTIONS: Priority[] = ["urgent", "high", "medium", "low"]

type TaskFiltersDropdownProps = {
  filters: TaskFilterState
  onChange: (next: TaskFilterState) => void
}

export function TaskFiltersDropdown({
  filters,
  onChange,
}: TaskFiltersDropdownProps) {
  const activeCount = countActiveTaskFilters(filters)

  function toggleStatus(status: TaskStatus) {
    const exists = filters.statuses.includes(status)
    const statuses = exists
      ? filters.statuses.filter((s) => s !== status)
      : [...filters.statuses, status]
    onChange({ ...filters, statuses })
  }

  function togglePriority(priority: Priority) {
    const exists = filters.priorities.includes(priority)
    const priorities = exists
      ? filters.priorities.filter((p) => p !== priority)
      : [...filters.priorities, priority]
    onChange({ ...filters, priorities })
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="h-9 gap-2 rounded-lg border border-input bg-background px-3 text-sm font-medium hover:bg-muted">
        <SlidersHorizontal className="size-4 text-muted-foreground" />
        <span>Filtros</span>
        {activeCount > 0 ? (
          <Badge variant="secondary" className="h-5 min-w-5 px-1.5 text-[11px]">
            {activeCount}
          </Badge>
        ) : null}
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Filtros</DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />

        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <CircleDot className="size-4 text-muted-foreground" />
            <span>Status</span>
            {filters.statuses.length > 0 ? (
              <Badge
                variant="secondary"
                className="ml-auto mr-1 h-4 px-1.5 text-[10px]"
              >
                {filters.statuses.length}
              </Badge>
            ) : null}
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="w-48">
            {STATUS_OPTIONS.map((status) => {
              const config = STATUS_CONFIG[status]
              return (
                <DropdownMenuCheckboxItem
                  key={status}
                  checked={filters.statuses.includes(status)}
                  onCheckedChange={() => toggleStatus(status)}
                  closeOnClick={false}
                >
                  <span className={cn("text-xs font-medium", config.color)}>
                    {config.label}
                  </span>
                </DropdownMenuCheckboxItem>
              )
            })}
          </DropdownMenuSubContent>
        </DropdownMenuSub>

        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <Flag className="size-4 text-muted-foreground" />
            <span>Prioridade</span>
            {filters.priorities.length > 0 ? (
              <Badge
                variant="secondary"
                className="ml-auto mr-1 h-4 px-1.5 text-[10px]"
              >
                {filters.priorities.length}
              </Badge>
            ) : null}
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="w-44">
            {PRIORITY_OPTIONS.map((priority) => {
              const config = PRIORITY_CONFIG[priority]
              return (
                <DropdownMenuCheckboxItem
                  key={priority}
                  checked={filters.priorities.includes(priority)}
                  onCheckedChange={() => togglePriority(priority)}
                  closeOnClick={false}
                >
                  <span className={cn("text-xs font-medium", config.color)}>
                    {config.label}
                  </span>
                </DropdownMenuCheckboxItem>
              )
            })}
          </DropdownMenuSubContent>
        </DropdownMenuSub>

        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <CalendarPlus className="size-4 text-muted-foreground" />
            <span>Data de criação</span>
            {filters.createdAt !== "all" ? (
              <span className="ml-auto mr-1 size-1.5 rounded-full bg-primary" />
            ) : null}
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="w-48">
            <DropdownMenuRadioGroup
              value={filters.createdAt}
              onValueChange={(value) =>
                onChange({
                  ...filters,
                  createdAt: value as DateFilterPreset,
                })
              }
            >
              {CREATED_DATE_OPTIONS.map((option) => (
                <DropdownMenuRadioItem key={option.value} value={option.value}>
                  {option.label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>

        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <CalendarCheck2 className="size-4 text-muted-foreground" />
            <span>Data de conclusão</span>
            {filters.completedAt !== "all" ? (
              <span className="ml-auto mr-1 size-1.5 rounded-full bg-primary" />
            ) : null}
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent className="w-52">
            <DropdownMenuRadioGroup
              value={filters.completedAt}
              onValueChange={(value) =>
                onChange({
                  ...filters,
                  completedAt: value as CompletionDateFilterPreset,
                })
              }
            >
              {COMPLETED_DATE_OPTIONS.map((option) => (
                <DropdownMenuRadioItem key={option.value} value={option.value}>
                  {option.label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          disabled={activeCount === 0}
          onClick={() => onChange(INITIAL_TASK_FILTERS)}
        >
          <X className="size-4" />
          Limpar filtros
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
