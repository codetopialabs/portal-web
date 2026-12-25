"use client";

import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { PickerField, type PickerSize } from "@/components/ui/picker-field";
import { Popover, PopoverContent } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

// Dates are plain text here, "2026-12-25", so no time zone can shift them.
// A month is "2026-12" and a year is "2026", so they compare as text too.

type View = "day" | "month" | "year";

const VIEWS = {
  day: { length: 10, columns: 7 },
  month: { length: 7, columns: 3 },
  year: { length: 4, columns: 3 },
} as const;

const YEARS_SHOWN = 12;
const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const toDate = (day: string) => new Date(`${day}T00:00:00Z`);
const toDay = (date: Date) => date.toISOString().slice(0, 10);
const yearOf = (day: string) => Number(day.slice(0, 4));
const today = () => {
  const now = new Date();
  return toDay(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())));
};

function addDays(day: string, count: number) {
  const date = toDate(day);
  date.setUTCDate(date.getUTCDate() + count);
  return toDay(date);
}

/** Keeps the day of the month, or takes the last day of a shorter month. */
function addMonths(day: string, count: number) {
  const date = toDate(day);
  const wanted = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + count);
  const last = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
  date.setUTCDate(Math.min(wanted, last));
  return toDay(date);
}

const write = (day: string, options: Intl.DateTimeFormatOptions) =>
  toDate(day).toLocaleDateString("en-GB", { ...options, timeZone: "UTC" });

const add = (view: View, day: string, count: number) =>
  view === "day" ? addDays(day, count) : addMonths(day, view === "month" ? count : count * 12);

interface DatePickerProps {
  id?: string;
  /** Needed when no <Label htmlFor> points at `id`. */
  "aria-label"?: string;
  /** "2026-12-25", or "2026-12" when picking a month. Empty when not set. */
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  /** The earliest and latest that can be chosen, written like `value`. */
  min?: string;
  max?: string;
  pick?: "day" | "month";
  /** "year" is quicker for dates long ago, such as birthdays. */
  startWith?: "year";
  placeholder?: string;
  clearable?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  size?: PickerSize;
  /** For the width and margins. */
  className?: string;
}

/**
 * The one date picker for the whole portal. Press the month and year at the
 * top to jump further. The arrow keys, Page Up and Page Down work too.
 */
export function DatePicker({
  id,
  "aria-label": ariaLabel,
  value,
  onChange,
  onBlur,
  min,
  max,
  pick = "day",
  startWith,
  placeholder = pick === "day" ? "Pick a date" : "Pick a month",
  clearable,
  disabled,
  invalid,
  size,
  className,
}: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const chosen = value.slice(0, VIEWS[pick].length);
  const full = chosen && (pick === "day" ? chosen : `${chosen}-01`);
  const text =
    full &&
    write(full, { day: pick === "day" ? "numeric" : undefined, month: "short", year: "numeric" });

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) onBlur?.();
      }}
    >
      <PickerField
        ref={triggerRef}
        id={id}
        aria-label={ariaLabel && `${ariaLabel}: ${text || placeholder}`}
        size={size}
        className={className}
        isFilled={!!chosen}
        disabled={disabled}
        invalid={invalid}
        icon={<CalendarDays />}
        onClear={
          clearable
            ? () => {
                onChange("");
                triggerRef.current?.focus();
              }
            : undefined
        }
        onKeyDown={(event) => {
          if (event.key !== "ArrowDown") return;
          event.preventDefault();
          setOpen(true);
        }}
      >
        <span className="truncate">{text || placeholder}</span>
      </PickerField>
      <PopoverContent
        align="start"
        collisionPadding={12}
        aria-label={ariaLabel ?? placeholder}
        // The calendar puts the focus on its own starting date.
        onOpenAutoFocus={(event) => event.preventDefault()}
        className="w-76 max-w-[calc(100vw-1.5rem)] gap-2 rounded-none border border-zinc-950 bg-white p-2 font-mono ring-0"
      >
        <Calendar
          chosen={chosen}
          start={full}
          min={min}
          max={max}
          pick={pick}
          startWith={!chosen && startWith ? startWith : pick}
          onChoose={(next) => {
            onChange(next);
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

function Calendar({
  chosen,
  start,
  min = "0001-01-01",
  max = "9999-12-31",
  pick,
  startWith,
  onChoose,
}: {
  chosen: string;
  start: string;
  min?: string;
  max?: string;
  pick: "day" | "month";
  startWith: View;
  onChoose: (value: string) => void;
}) {
  const first = min.length === 7 ? `${min}-01` : min;
  const last = max.length === 7 ? addDays(addMonths(`${max}-01`, 1), -1) : max;
  const within = (day: string) => (day < first ? first : day > last ? last : day);

  const [view, setView] = useState<View>(startWith);
  /** The day the keyboard is on. Its month or year is what shows. */
  const [cursor, setCursor] = useState(within(start || today()));
  const [takesFocus, setTakesFocus] = useState(true);
  const gridRef = useRef<HTMLDivElement>(null);
  const { length, columns } = VIEWS[view];
  const cursorKey = cursor.slice(0, length);

  useEffect(() => {
    if (takesFocus)
      gridRef.current
        ?.querySelector<HTMLElement>(`[data-key="${cursorKey}"]`)
        ?.focus({ preventScroll: true });
  }, [cursorKey, takesFocus]);

  const firstYear = Math.floor(yearOf(cursor) / YEARS_SHOWN) * YEARS_SHOWN;
  const pageStart =
    view === "day"
      ? `${cursor.slice(0, 7)}-01`
      : `${String(view === "month" ? yearOf(cursor) : firstYear).padStart(4, "0")}-01-01`;
  const monthsShown = view === "day" ? 1 : view === "month" ? 12 : 12 * YEARS_SHOWN;
  const nextPage = addMonths(pageStart, monthsShown);
  const cellCount =
    view === "day" ? Number(addDays(nextPage, -1).slice(8)) : view === "month" ? 12 : YEARS_SHOWN;
  const cells = Array.from({ length: cellCount }, (_, index) => add(view, pageStart, index));
  const blanks = view === "day" ? (toDate(pageStart).getUTCDay() + 6) % 7 : 0;

  const title =
    view === "day"
      ? write(cursor, { month: "long", year: "numeric" })
      : view === "month"
        ? String(yearOf(cursor))
        : `${firstYear} to ${firstYear + YEARS_SHOWN - 1}`;
  const unit = { day: "month", month: "year", year: "years" }[view];

  const turnPage = (direction: 1 | -1) => {
    setTakesFocus(false);
    setCursor(within(addMonths(cursor, direction * monthsShown)));
  };

  const choose = (day: string) => {
    if (view === pick) {
      onChoose(day.slice(0, length));
      return;
    }
    setTakesFocus(true);
    setCursor(within(view === "year" ? `${day.slice(0, 4) + cursor.slice(4, 7)}-01` : day));
    setView(view === "year" ? "month" : "day");
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    const moves: Record<string, () => string> = {
      ArrowLeft: () => add(view, cursor, -1),
      ArrowRight: () => add(view, cursor, 1),
      ArrowUp: () => add(view, cursor, -columns),
      ArrowDown: () => add(view, cursor, columns),
      PageUp: () => addMonths(cursor, -monthsShown),
      PageDown: () => addMonths(cursor, monthsShown),
      Home: () => cells[0],
      End: () => cells[cells.length - 1],
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    setTakesFocus(true);
    setCursor(within(move()));
  };

  const now = today();
  const arrow =
    "flex h-11 w-11 items-center justify-center text-zinc-950 transition-colors hover:bg-grey-200 disabled:pointer-events-none disabled:text-zinc-300";

  return (
    <>
      <div className="flex items-center justify-between">
        <button
          type="button"
          aria-label={`Earlier ${unit}`}
          disabled={pageStart <= first}
          onClick={() => turnPage(-1)}
          className={arrow}
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          aria-live="polite"
          disabled={view === "year"}
          onClick={() => {
            setTakesFocus(true);
            setView(view === "day" ? "month" : "year");
          }}
          className="flex h-11 items-center gap-1.5 px-3 font-sans text-base font-bold text-zinc-950 transition-colors hover:bg-grey-200 disabled:pointer-events-none"
        >
          {title}
          {view !== "year" && <ChevronDown aria-hidden className="h-4 w-4 text-zinc-500" />}
        </button>
        <button
          type="button"
          aria-label={`Later ${unit}`}
          disabled={nextPage > last}
          onClick={() => turnPage(1)}
          className={arrow}
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* biome-ignore lint/a11y/noStaticElementInteractions: the arrow keys move between the buttons in it */}
      <div
        ref={gridRef}
        onKeyDown={handleKeyDown}
        className={cn(
          "grid content-start",
          view === "day" ? "min-h-64 grid-cols-7" : "grid-cols-3 gap-1"
        )}
      >
        {view === "day" &&
          WEEKDAYS.map((weekday) => (
            <span
              key={weekday}
              className="flex h-8 items-center justify-center text-xs text-zinc-500"
            >
              <span aria-hidden>{weekday.slice(0, 2)}</span>
              <span className="sr-only">{weekday}</span>
            </span>
          ))}
        {blanks > 0 && <span style={{ gridColumn: `span ${blanks}` }} />}
        {cells.map((day) => {
          const key = day.slice(0, length);
          const isChosen = !!chosen && key === chosen.slice(0, length);
          const isNow = key === now.slice(0, length);
          return (
            <button
              key={key}
              type="button"
              data-key={key}
              tabIndex={key === cursorKey ? 0 : -1}
              aria-label={
                view === "day"
                  ? write(day, { weekday: "long", day: "numeric", month: "long", year: "numeric" })
                  : view === "month"
                    ? write(day, { month: "long", year: "numeric" })
                    : undefined
              }
              aria-pressed={isChosen}
              aria-current={isNow ? "date" : undefined}
              disabled={key < first.slice(0, length) || key > last.slice(0, length)}
              onClick={() => choose(day)}
              className={cn(
                "text-sm outline-none transition-colors focus-visible:ring-1 focus-visible:ring-zinc-950 focus-visible:ring-inset disabled:pointer-events-none disabled:text-zinc-300",
                view === "day" ? "h-9" : "h-12 font-medium",
                isChosen
                  ? "bg-black text-white focus-visible:ring-white"
                  : "text-zinc-950 hover:bg-grey-200",
                isNow && !isChosen && "font-bold underline underline-offset-4"
              )}
            >
              {view === "day"
                ? Number(day.slice(8))
                : view === "month"
                  ? write(day, { month: "short" })
                  : yearOf(day)}
            </button>
          );
        })}
      </div>

      {now >= first && now <= last && (
        <button
          type="button"
          onClick={() => onChoose(now.slice(0, VIEWS[pick].length))}
          className="h-10 border-t border-grey-200 text-sm font-medium text-zinc-950 transition-colors hover:bg-grey-200"
        >
          {pick === "day" ? "Today" : "This month"}
        </button>
      )}
    </>
  );
}
