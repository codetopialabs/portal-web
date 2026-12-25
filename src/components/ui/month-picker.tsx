"use client";

import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

/** Written like "2026-01". */
export type Month = string;

const nameOf = (month: Month, length: "short" | "long") =>
  new Date(month).toLocaleDateString("en-GB", { month: length, timeZone: "UTC" });

const yearOf = (month: Month) => Number(month.slice(0, 4));

/** Pick a year with the arrows, then one of its twelve months. */
export function MonthPicker({
  label,
  value,
  first,
  last,
  within,
  onChange,
}: {
  label: string;
  value: Month;
  /** The earliest and latest months that can be chosen. */
  first: Month;
  last: Month;
  /** Months to shade, to show the period being chosen. */
  within?: [Month, Month];
  onChange: (month: Month) => void;
}) {
  const [open, setOpen] = useState(false);
  const [year, setYear] = useState(yearOf(value));
  const months = Array.from(
    { length: 12 },
    (_, index) => `${year}-${String(index + 1).padStart(2, "0")}`
  );
  const arrow =
    "flex h-11 w-11 items-center justify-center text-zinc-950 transition-colors hover:bg-grey-200 disabled:pointer-events-none disabled:text-zinc-300";

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        // Always opens on the year of the month that is chosen now.
        if (next) setYear(yearOf(value));
        setOpen(next);
      }}
    >
      <PopoverTrigger
        aria-label={`${label}: ${nameOf(value, "long")} ${yearOf(value)}`}
        className="flex h-11 w-full items-center gap-3 border border-grey-300 bg-white px-3 text-left font-mono text-sm transition-colors hover:border-zinc-950 data-[state=open]:border-zinc-950"
      >
        <span className="text-zinc-500">{label}</span>
        <span className="font-medium text-zinc-950">
          {nameOf(value, "short")} {yearOf(value)}
        </span>
        <CalendarDays className="ml-auto h-4 w-4 shrink-0 text-zinc-500" />
      </PopoverTrigger>
      <PopoverContent
        align="start"
        collisionPadding={12}
        aria-label={`${label}, choose a month`}
        className="w-72 gap-2 rounded-none border border-zinc-950 bg-white p-2 font-mono ring-0"
      >
        <div className="flex items-center justify-between">
          <button
            type="button"
            aria-label="Year before"
            disabled={year <= yearOf(first)}
            onClick={() => setYear(year - 1)}
            className={arrow}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span aria-live="polite" className="font-sans text-lg font-bold text-zinc-950">
            {year}
          </span>
          <button
            type="button"
            aria-label="Year after"
            disabled={year >= yearOf(last)}
            onClick={() => setYear(year + 1)}
            className={arrow}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
        <div className="grid grid-cols-3 gap-1">
          {months.map((month) => {
            const isChosen = month === value;
            const isWithin = within && month >= within[0] && month <= within[1];
            return (
              <button
                key={month}
                type="button"
                aria-label={`${nameOf(month, "long")} ${year}`}
                aria-pressed={isChosen}
                disabled={month < first || month > last}
                onClick={() => {
                  onChange(month);
                  setOpen(false);
                }}
                className={cn(
                  "h-11 text-sm font-medium transition-colors disabled:pointer-events-none disabled:text-zinc-300",
                  isChosen
                    ? "bg-black text-white"
                    : cn("text-zinc-950 hover:bg-zinc-300", isWithin && "bg-grey-200")
                )}
              >
                {nameOf(month, "short")}
              </button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
