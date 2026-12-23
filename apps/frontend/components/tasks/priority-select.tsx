"use client"

import type { Priority } from "@meu-projeto/types"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { PRIORITY_CONFIG } from "@/lib/constants"

const PRIORITIES = Object.keys(PRIORITY_CONFIG) as Priority[]

type PrioritySelectProps = {
  value: Priority
  onChange: (value: Priority) => void
}

export function PrioritySelect({ value, onChange }: PrioritySelectProps) {
  return (
    <Select
      value={value}
      onValueChange={(next) => {
        if (next) onChange(next as Priority)
      }}
    >
      <SelectTrigger>
        <SelectValue>{PRIORITY_CONFIG[value]?.label}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {PRIORITIES.map((priority) => (
          <SelectItem key={priority} value={priority}>
            {PRIORITY_CONFIG[priority].label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
