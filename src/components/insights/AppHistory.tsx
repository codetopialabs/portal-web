"use client";

import { Download } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import type { PortalApp } from "@/data/apps";
import { useAppHistory } from "@/hooks/useInsights";
import { cn } from "@/lib/utils";
import type { AppHistory as History, HistorySeries } from "@/types/insights.types";
import { formatMonthYear } from "./format";
import { HistoryChart } from "./HistoryCharts";
import { Bars, Nothing, Section } from "./parts";

/** Months are written like "2026-01". */
type Month = string;

const monthsBack = (from: Month, count: number): Month => {
  const [year, month] = from.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1 - count, 1)).toISOString().slice(0, 7);
};

function monthsBetween(first: Month, last: Month): Month[] {
  const months = [last];
  while (months[0] > first) months.unshift(monthsBack(months[0], 1));
  return months;
}

function presets(first: Month, now: Month) {
  const clamp = (month: Month) => (month < first ? first : month);
  const thisYear = Number(now.slice(0, 4));
  const years = Array.from(
    { length: thisYear - Number(first.slice(0, 4)) + 1 },
    (_, index) => thisYear - index
  ).slice(0, 4);
  const all = [
    { label: "6 months", from: clamp(monthsBack(now, 5)), to: now },
    { label: "12 months", from: clamp(monthsBack(now, 11)), to: now },
    ...years.map((year) => ({
      label: String(year),
      from: clamp(`${year}-01`),
      to: year === thisYear ? now : `${year}-12`,
    })),
    { label: "Everything", from: first, to: now },
  ];
  // A young community has several names for the same months. Keep the clearest.
  return all.filter(
    (one, index) =>
      one.label === "Everything" ||
      (!(one.from === first && one.to === now) &&
        all.findIndex((other) => other.from === one.from && other.to === one.to) === index)
  );
}

function PeriodPicker({
  first,
  from,
  to,
  onChange,
}: {
  first: Month;
  from: Month;
  to: Month;
  onChange: (from: Month, to: Month) => void;
}) {
  const now = new Date().toISOString().slice(0, 7);
  const months = monthsBetween(first, now).reverse();
  const picker = (
    label: string,
    value: Month,
    options: Month[],
    choose: (month: Month) => void
  ) => (
    <div className="flex items-center gap-2 font-mono text-sm text-zinc-500">
      {label}
      <Select value={value} onValueChange={choose}>
        <SelectTrigger
          aria-label={`${label} month`}
          className="h-10 w-44 rounded-none border-grey-300 bg-white font-mono text-sm text-zinc-950"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="max-h-72 rounded-none">
          {options.map((month) => (
            <SelectItem key={month} value={month} className="rounded-none font-mono text-sm">
              {formatMonthYear(month)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
      <fieldset className="flex flex-wrap gap-2">
        <legend className="sr-only">Choose a period</legend>
        {presets(first, now).map((preset) => {
          const chosen = preset.from === from && preset.to === to;
          return (
            <button
              key={preset.label}
              type="button"
              aria-pressed={chosen}
              onClick={() => onChange(preset.from, preset.to)}
              className={cn(
                "h-10 border px-3.5 font-mono text-sm font-medium transition-colors",
                chosen
                  ? "border-black bg-black text-white"
                  : "border-grey-300 bg-white text-zinc-700 hover:border-zinc-950"
              )}
            >
              {preset.label}
            </button>
          );
        })}
      </fieldset>
      <div className="flex flex-wrap gap-3">
        {picker(
          "From",
          from,
          months.filter((month) => month <= to),
          (month) => onChange(month, to)
        )}
        {picker(
          "To",
          to,
          months.filter((month) => month >= from),
          (month) => onChange(from, month)
        )}
      </div>
    </div>
  );
}

function downloadTable(app: PortalApp, { months, series }: History) {
  const quote = (text: string) => `"${text.replaceAll('"', '""')}"`;
  const lines = [
    ["Month", ...series.map((row) => quote(row.name))],
    ...months.map((month, index) => [
      month.slice(0, 7),
      ...series.map((row) => String(row.values[index] ?? "")),
    ]),
  ];
  // The mark at the start lets spreadsheet apps read accents correctly.
  const file = new Blob([`\uFEFF${lines.map((line) => line.join(",")).join("\r\n")}`], {
    type: "text/csv",
  });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = `${app.slug}-${months[0].slice(0, 7)}-to-${months[months.length - 1].slice(0, 7)}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
}

export function AppHistory({ app }: { app: PortalApp }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { data, isError, isPlaceholderData, refetch } = useAppHistory(
    app.slug,
    params.get("from"),
    params.get("to")
  );

  if (isError) {
    return (
      <EmptyState
        illustration="oops"
        title="The past numbers didn't load"
        actions={
          <>
            <Button onClick={() => refetch()} className="h-11 px-6 font-mono">
              Try again
            </Button>
            <Button
              variant="outline"
              onClick={() => router.replace(pathname)}
              className="h-11 px-6 font-mono"
            >
              Show the last 12 months
            </Button>
          </>
        }
      >
        Something went wrong on our side, or the period in the address isn't one we know.
      </EmptyState>
    );
  }
  if (!data) {
    return (
      <div className="grid gap-5 md:grid-cols-2" aria-busy="true">
        <Skeleton className="h-10 w-full md:col-span-2" />
        <Skeleton className="h-72 w-full" />
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }
  if (data.series.length === 0) {
    return <Nothing>There are no past numbers for your part of this app.</Nothing>;
  }

  const charts = data.series.filter((series) => !series.group);
  const groups = [...new Set(data.series.flatMap((series) => series.group ?? []))];

  return (
    <div className={cn("space-y-12 transition-opacity", isPlaceholderData && "opacity-60")}>
      <PeriodPicker
        first={data.firstMonth.slice(0, 7)}
        from={data.months[0].slice(0, 7)}
        to={data.months[data.months.length - 1].slice(0, 7)}
        onChange={(from, to) =>
          router.replace(`${pathname}?from=${from}&to=${to}`, { scroll: false })
        }
      />

      <div className="grid gap-x-14 gap-y-12 md:grid-cols-2">
        {charts.map((series) => (
          <HistoryChart key={series.key} series={series} months={data.months} />
        ))}
      </div>

      {groups.map((name) => (
        <Split
          key={name}
          name={name}
          rows={data.series.filter((series) => series.group === name)}
          months={data.months}
        />
      ))}

      <Section title="Month by month" note="The numbers behind the charts, newest first.">
        <Table history={data} />
        <Button
          variant="outline"
          onClick={() => downloadTable(app, data)}
          className="mt-4 h-10 gap-2 px-5 font-mono"
        >
          <Download className="h-4 w-4" />
          Download as a spreadsheet
        </Button>
      </Section>
    </div>
  );
}

/** One number split up, compared over the whole period and then month by month. */
function Split({ name, rows, months }: { name: string; rows: HistorySeries[]; months: string[] }) {
  const totals = rows
    .map((row) => ({
      row,
      total: row.values.reduce<number>((sum, value) => sum + (value ?? 0), 0),
    }))
    .sort((a, b) => b.total - a.total);
  return (
    <Section title={name} note="Over the whole period, most first.">
      <Bars
        data={totals.map(({ row, total }) => ({
          key: row.key,
          label: row.name,
          value: total,
          text: total.toLocaleString("en"),
          note: row.previous === null ? undefined : `(${row.previous} before)`,
        }))}
      />
      <div className="mt-10 grid gap-x-14 gap-y-12 md:grid-cols-2">
        {rows.map((row) => (
          <HistoryChart key={row.key} series={row} months={months} />
        ))}
      </div>
    </Section>
  );
}

function Table({ history: { months, series } }: { history: History }) {
  const cell = "whitespace-nowrap border-b border-zinc-200 px-4 py-3 text-right";
  return (
    <section className="mt-4 overflow-x-auto border-t border-zinc-200" aria-label="Month by month">
      <table className="w-full border-collapse font-mono text-sm">
        <thead>
          <tr>
            <th
              scope="col"
              className={cn(
                cell,
                "sticky left-0 bg-white pl-0 text-left font-medium text-zinc-500"
              )}
            >
              Month
            </th>
            {series.map((row) => (
              <th
                key={row.key}
                scope="col"
                className={cn(
                  cell,
                  "min-w-28 max-w-40 whitespace-normal align-bottom font-medium text-zinc-500"
                )}
              >
                {row.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {months
            .map((month, index) => ({ month, index }))
            .reverse()
            .map(({ month, index }) => (
              <tr key={month}>
                <th
                  scope="row"
                  className={cn(
                    cell,
                    "sticky left-0 bg-white pl-0 text-left font-medium text-zinc-950"
                  )}
                >
                  {formatMonthYear(month)}
                </th>
                {series.map((row) => (
                  <td key={row.key} className={cn(cell, "tabular-nums text-zinc-700")}>
                    {row.values[index]?.toLocaleString("en") ?? "–"}
                  </td>
                ))}
              </tr>
            ))}
        </tbody>
      </table>
    </section>
  );
}
