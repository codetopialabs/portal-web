"use client";

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { HistorySeries } from "@/types/insights.types";
import { formatMonthYear, formatShortMonth, plural } from "./format";

const PLOT_HEIGHT = 140;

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
  const span = plural(months.length, "month");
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

export function HistoryChart({ series, months }: { series: HistorySeries; months: string[] }) {
  const headline = summary(series, months);
  return (
    <figure className="flex flex-col border border-grey-200 bg-white p-5">
      <figcaption>
        <h3 className="font-mono text-sm font-medium text-zinc-700">{series.name}</h3>
        {headline ? (
          <>
            <p className="mt-1 flex flex-wrap items-baseline gap-x-2">
              <span className="font-sans text-3xl font-bold tracking-tight text-zinc-950">
                {headline.value.toLocaleString("en")}
              </span>
              <span className="font-mono text-sm text-zinc-500">{headline.unit}</span>
            </p>
            <p className="mt-1 min-h-4 font-mono text-xs text-zinc-500">{headline.note}</p>
          </>
        ) : (
          <p className="mt-2 font-mono text-sm text-zinc-500">
            We weren't counting this in these months.
          </p>
        )}
      </figcaption>
      {headline && <Plot series={series} months={months} />}
    </figure>
  );
}

function Plot({
  series: { name, kind, values },
  months,
}: {
  series: HistorySeries;
  months: string[];
}) {
  const max = Math.max(1, ...values.map((value) => value ?? 0));
  const labelEvery = Math.ceil(months.length / 6);

  return (
    <div className="mt-auto pt-5">
      <div className="relative border-b border-grey-300" style={{ height: PLOT_HEIGHT }}>
        {kind === "level" && <Area values={values} max={max} />}
        <ol
          className={cn("absolute inset-0 flex", months.length > 24 ? "gap-px" : "gap-1")}
          aria-label={`${name}, month by month`}
        >
          {values.map((value, index) => {
            const text = `${formatMonthYear(months[index])}: ${value === null ? "not counted yet" : value.toLocaleString("en")}`;
            return (
              <li key={months[index]} className="flex min-w-0 flex-1">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      aria-label={text}
                      className="group flex w-full items-end justify-center outline-none hover:bg-grey-100 focus-visible:bg-grey-200"
                    >
                      {kind === "level" ? (
                        <span
                          className="h-2.5 w-2.5 shrink-0 translate-y-1/2 rounded-full border-2 border-white bg-[var(--app)] opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
                          style={{ marginBottom: ((value ?? 0) / max) * (PLOT_HEIGHT - 8) }}
                        />
                      ) : (
                        <span
                          className="w-full max-w-6 bg-[var(--app)]"
                          style={{ height: `${((value ?? 0) / max) * 100}%` }}
                        />
                      )}
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>{text}</TooltipContent>
                </Tooltip>
              </li>
            );
          })}
        </ol>
      </div>
      <div className={cn("mt-2 flex", months.length > 24 ? "gap-px" : "gap-1")} aria-hidden="true">
        {months.map((month, index) => (
          <span
            key={month}
            className="flex min-w-0 flex-1 justify-center whitespace-nowrap font-mono text-xs text-zinc-500"
          >
            {/* Counted from the end, so the last month always has its name. */}
            {(months.length - 1 - index) % labelEvery === 0 && formatShortMonth(month, months)}
          </span>
        ))}
      </div>
    </div>
  );
}

function Area({ values, max }: { values: (number | null)[]; max: number }) {
  // Each point sits in the middle of its month, under the part you point at.
  const points = values.map((value, index) => [
    ((index + 0.5) / values.length) * 100,
    PLOT_HEIGHT - ((value ?? 0) / max) * (PLOT_HEIGHT - 8),
  ]);
  const line = points.map(([x, y]) => `${x},${y}`).join(" ");
  return (
    <svg
      viewBox={`0 0 100 ${PLOT_HEIGHT}`}
      preserveAspectRatio="none"
      className="absolute inset-0 h-full w-full text-[var(--app)]"
      aria-hidden="true"
    >
      <polygon
        points={`${points[0][0]},${PLOT_HEIGHT} ${line} ${points[points.length - 1][0]},${PLOT_HEIGHT}`}
        fill="currentColor"
        opacity="0.14"
      />
      <polyline
        points={line}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
