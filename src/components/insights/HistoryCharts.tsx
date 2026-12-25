"use client";

import { cn } from "@/lib/utils";
import type { HistorySeries } from "@/types/insights.types";
import { formatMonthYear, formatShortMonth, plural } from "./format";
import { Hint, Squares, squareSize } from "./squares";

/** What the number above a chart says, and how it is measured. */
function summary({ kind, values, previous }: HistorySeries, months: string[]) {
  const counted = values.filter((value) => value !== null);
  if (counted.length === 0) return null;

  if (kind === "level") {
    const difference = counted[counted.length - 1] - counted[0];
    return {
      value: counted[counted.length - 1],
      unit: `by ${formatMonthYear(months[months.length - 1])}`,
      note:
        counted.length < 2
          ? ""
          : `${difference >= 0 ? "Up" : "Down"} ${Math.abs(difference)} since ${formatMonthYear(months[0])}`,
    };
  }
  if (kind === "people") {
    const average = counted.reduce((sum, value) => sum + value, 0) / counted.length;
    return {
      value: Math.round(average * 10) / 10,
      unit: "a month, on average",
      note:
        counted.length < values.length
          ? `Counted since ${formatMonthYear(months[values.findIndex((value) => value !== null)])}`
          : "Each person counts once a month",
    };
  }
  const total = counted.reduce((sum, value) => sum + value, 0);
  const span = months.length === 1 ? "month" : plural(months.length, "month");
  return {
    value: total,
    unit: "in total",
    note:
      previous === null
        ? ""
        : total === previous
          ? `Same as the ${span} before`
          : `${Math.abs(total - previous)} ${total > previous ? "more" : "fewer"} than the ${span} before`,
  };
}

interface ChartProps {
  series: HistorySeries;
  months: string[];
  /** Bigger squares, for a chart that has the full width. */
  large?: boolean;
}

export function HistoryChart({ series, months, large }: ChartProps) {
  const headline = summary(series, months);
  return (
    <figure className="flex min-w-0 flex-col border-t border-zinc-200 pt-5">
      <figcaption>
        <h3 className="font-mono text-[15px] font-semibold text-zinc-950">{series.name}</h3>
        {headline ? (
          <>
            <p className="mt-1 flex flex-wrap items-baseline gap-x-2">
              <span className="font-sans text-[32px] font-bold leading-tight text-zinc-950">
                {headline.value.toLocaleString("en")}
              </span>
              <span className="font-mono text-sm text-zinc-500">{headline.unit}</span>
            </p>
            <p className="min-h-5 font-mono text-sm text-zinc-500">{headline.note}</p>
          </>
        ) : (
          <p className="mt-2 font-mono text-sm text-zinc-500">
            We weren't counting this in these months.
          </p>
        )}
      </figcaption>
      {headline && <Plot series={series} months={months} large={large} />}
    </figure>
  );
}

const MOST_ROWS = 10;
const FEWEST_ROWS = 4;
const ACROSS = {
  1: "w-full max-w-2 grid-cols-1",
  2: "grid-cols-[repeat(2,8px)]",
  3: "grid-cols-[repeat(3,8px)]",
};
const ACROSS_LARGE = {
  1: "sm:max-w-3.5",
  2: "sm:grid-cols-[repeat(2,14px)]",
  3: "sm:grid-cols-[repeat(3,14px)]",
};

function Plot({ series: { name, values }, months, large }: ChartProps) {
  const max = Math.max(1, ...values.map((value) => value ?? 0));
  // Three squares across when there is room, as on the overview.
  const across = months.length <= 6 ? 3 : months.length <= 14 ? 2 : 1;
  const size = squareSize(max, across * MOST_ROWS);
  // Only as tall as the squares need, so short charts leave no hole above them.
  const rows = Math.max(FEWEST_ROWS, Math.ceil(max / size / across));
  const labelEvery = Math.ceil(months.length / 6);

  return (
    <>
      <ol
        className={cn("mt-auto flex items-end pt-6", months.length > 40 ? "gap-px" : "gap-1")}
        style={{ "--rows": rows } as React.CSSProperties}
        aria-label={`${name}, month by month`}
      >
        {values.map((value, index) => {
          const month = formatMonthYear(months[index]);
          const isLast = index === months.length - 1;
          return (
            <li key={months[index]} className="min-w-0 flex-1">
              <Hint
                text={`${month}: ${value === null ? "not counted yet" : value.toLocaleString("en")}`}
                className={cn(
                  "flex h-[calc(var(--rows)*12px+56px)] w-full flex-col items-center justify-end gap-2 hover:bg-zinc-100",
                  large && "sm:h-[calc(var(--rows)*18px+56px)]"
                )}
              >
                {months.length <= 14 && (
                  <b className="font-mono text-xs font-semibold text-zinc-950">
                    {value?.toLocaleString("en") ?? "–"}
                  </b>
                )}
                {/* Turned upside down, so a row that isn't full ends up on top. */}
                <span
                  className={cn(
                    "grid -scale-y-100 gap-1",
                    ACROSS[across],
                    large && ACROSS_LARGE[across]
                  )}
                >
                  <Squares
                    count={Math.ceil((value ?? 0) / size)}
                    className={cn(
                      "h-2 w-full",
                      large && "sm:h-3.5",
                      isLast ? "bg-black" : "bg-zinc-300"
                    )}
                  />
                </span>
                <span className="flex h-4 w-full justify-center whitespace-nowrap font-mono text-xs text-zinc-500">
                  {/* Counted from the end, so the last month always has its name. */}
                  {(months.length - 1 - index) % labelEvery === 0 &&
                    formatShortMonth(months[index], months)}
                </span>
              </Hint>
            </li>
          );
        })}
      </ol>
      <p className="mt-2 font-mono text-xs text-zinc-500">
        {size === 1 ? "Each square is one." : `Each square is up to ${size.toLocaleString("en")}.`}
      </p>
    </>
  );
}
