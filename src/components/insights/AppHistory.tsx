"use client";

import { ChevronDown, Download } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { type Month, MonthPicker } from "@/components/ui/month-picker";
import { Skeleton } from "@/components/ui/skeleton";
import type { PortalApp } from "@/data/apps";
import { useAppHistory } from "@/hooks/useInsights";
import { cn } from "@/lib/utils";
import type { AppHistory as History, HistorySeries } from "@/types/insights.types";
import { formatMonthYear } from "./format";
import { HistoryChart } from "./HistoryCharts";
import { Bars, Facts, Nothing, Section } from "./parts";
import { Tabs } from "./Tabs";

const monthsBack = (from: Month, count: number): Month => {
  const [year, month] = from.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1 - count, 1)).toISOString().slice(0, 7);
};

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
                "h-11 border px-3.5 font-mono text-sm font-medium transition-colors",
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
      {/* Choosing a start after the end moves the end along, and the other way round. */}
      <div className="grid w-full grid-cols-1 gap-2 min-[360px]:grid-cols-2 sm:w-[25rem]">
        <MonthPicker
          label="From"
          value={from}
          first={first}
          last={now}
          within={[from, to]}
          onChange={(month) => onChange(month, month > to ? month : to)}
        />
        <MonthPicker
          label="To"
          value={to}
          first={first}
          last={now}
          within={[from, to]}
          onChange={(month) => onChange(month < from ? month : from, month)}
        />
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
        onChange={(from, to) => {
          const next = new URLSearchParams(params);
          next.set("from", from);
          next.set("to", to);
          router.replace(`${pathname}?${next}`, { scroll: false });
        }}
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

      <ExactNumbers app={app} history={data} />
    </div>
  );
}

/** One number split up: a comparison first, then a tab for each part. */
function Split({ name, rows, months }: { name: string; rows: HistorySeries[]; months: string[] }) {
  const totals = rows
    .map((row) => ({
      row,
      total: row.values.reduce<number>((sum, value) => sum + (value ?? 0), 0),
    }))
    .sort((a, b) => b.total - a.total);
  const everything = totals.reduce((sum, { total }) => sum + total, 0);

  const part = (row: HistorySeries) => {
    const total = totals.find((one) => one.row === row)?.total ?? 0;
    if (total === 0) return <Nothing>Nothing for {row.name} in these months.</Nothing>;
    const most = Math.max(...row.values.map((value) => value ?? 0));
    return (
      <div>
        <HistoryChart series={row} months={months} large />
        <Facts
          items={[
            { label: "of the total", value: `${Math.round((total / everything) * 100)}%` },
            {
              label: "place, most first",
              value: `${totals.filter((one) => one.total > total).length + 1} of ${rows.length}`,
            },
            ...(months.length > 1
              ? [
                  {
                    label: `busiest month, with ${most.toLocaleString("en")}`,
                    value: formatMonthYear(months[row.values.lastIndexOf(most)]),
                  },
                ]
              : []),
          ]}
        />
      </div>
    );
  };

  return (
    <Section title={name} note="Compare them all, or pick one to see it month by month.">
      <div className="mt-4">
        <Tabs
          label={name}
          param="show"
          tabs={[
            {
              key: "all",
              label: "Compare all",
              content: (
                <Bars
                  data={totals.map(({ row, total }) => ({
                    key: row.key,
                    label: row.name,
                    value: total,
                    text: total.toLocaleString("en"),
                    note: row.previous === null ? undefined : `(${row.previous} before)`,
                  }))}
                />
              ),
            },
            ...rows.map((row) => ({ key: row.key, label: row.name, content: part(row) })),
          ]}
        />
      </div>
    </Section>
  );
}

/** The table behind the charts. Closed at first, because the charts say it better. */
function ExactNumbers({ app, history }: { app: PortalApp; history: History }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <section aria-label="Exact numbers" className="border-t border-zinc-200 pt-6">
      <div className="flex flex-wrap gap-3">
        <Button
          variant="outline"
          aria-expanded={isOpen}
          onClick={() => setIsOpen(!isOpen)}
          className="h-11 gap-2 px-5 font-mono"
        >
          {isOpen ? "Hide exact numbers" : "Show exact numbers"}
          <ChevronDown className={cn("h-4 w-4 transition-transform", isOpen && "rotate-180")} />
        </Button>
        <Button
          variant="outline"
          onClick={() => downloadTable(app, history)}
          className="h-11 gap-2 px-5 font-mono"
        >
          <Download className="h-4 w-4" />
          Download as a spreadsheet
        </Button>
      </div>
      {isOpen && <Table history={history} />}
    </section>
  );
}

function Table({ history: { months, series } }: { history: History }) {
  const rows = months
    .map((month, index) => ({ month, index }))
    .filter(({ index }) => series.some((row) => row.values[index]))
    .reverse();
  const empty = months.length - rows.length;
  if (rows.length === 0) return <Nothing>Nothing was counted in these months.</Nothing>;
  const cell = "whitespace-nowrap border-b border-zinc-200 px-4 py-3 text-right";
  return (
    <>
      <section
        className="mt-6 overflow-x-auto border-t border-zinc-200"
        aria-label="Month by month"
      >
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
            {rows.map(({ month, index }) => (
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
      {empty > 0 && (
        <p className="mt-3 font-mono text-sm text-zinc-500">
          {empty === 1 ? "1 month with nothing is" : `${empty} months with nothing are`} left out.
          The spreadsheet has every month.
        </p>
      )}
    </>
  );
}
