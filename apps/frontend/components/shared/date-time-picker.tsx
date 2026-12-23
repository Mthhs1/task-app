"use client"

import { useState } from "react"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { ChevronDownIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

type DateTimePickerProps = {
  date?: Date
  onDateChange: (date: Date | undefined) => void
  time?: string
  onTimeChange: (time: string) => void
  placeholder?: string
}

export function DateTimePicker({
  date,
  onDateChange,
  time = "08:00",
  onTimeChange,
  placeholder = "Selecionar data",
}: DateTimePickerProps) {
  const [calendarOpen, setCalendarOpen] = useState(false)

  return (
    <div className="flex min-w-0 gap-2">
      <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
        <PopoverTrigger
          render={
            <Button
              type="button"
              variant="outline"
              className="min-w-0 flex-1 justify-between font-normal"
            >
              <span className="truncate">
                {date
                  ? format(date, "dd 'de' MMM 'de' yyyy", { locale: ptBR })
                  : placeholder}
              </span>
              <ChevronDownIcon className="size-4 shrink-0" data-icon="inline-end" />
            </Button>
          }
        />
        <PopoverContent className="w-auto overflow-hidden p-0" align="start">
          <Calendar
            mode="single"
            selected={date}
            captionLayout="dropdown"
            defaultMonth={date}
            onSelect={(selected) => {
              onDateChange(selected)
              setCalendarOpen(false)
            }}
            locale={ptBR}
          />
        </PopoverContent>
      </Popover>
      <Input
        type="time"
        value={time}
        onChange={(e) => onTimeChange(e.target.value)}
        className="w-24 shrink-0 appearance-none bg-background [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
      />
    </div>
  )
}
