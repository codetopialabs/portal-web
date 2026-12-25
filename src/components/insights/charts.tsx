"use client";

import type React from "react";
import { cn } from "@/lib/utils";
import { percent, plural } from "./format";
import { Hint } from "./squares";

/* Each chart answers one kind of question. All greys, darkest for what matters most. */

// ─── Is it going up or down? ─────────────────────────────────────────────────

export interface Point {
  label: string;
  value: number;
  /** Said when pointing at it. */
  detail: string;
  /** A second number to hold it against, drawn as a dashed line. */
  against?: number;
}

export function LineChart({
  data,
  caption,
  names,
}: {
  data: Point[];
  caption: string;
  /** What each line is, when there are two. */
  names?: { value: string; against: string };
}) {
  const max = Math.max(1, ...data.flatMap((point) => [point.value, point.against ?? 0]));
  const top = Math.max(...data.map((point) => point.value));
  const highest = data.findIndex((point) => point.value === top);
  const x = (index: number) => ((index + 0.5) / data.length) * 100;
  // Leaves room above the line for its numbers.
  const y = (value: number) => 100 - (value / max) * 80;
  const line = data.map((point, index) => `${x(index)},${y(point.value)}`).join(" L");
  const against = data.map((point, index) => `${x(index)},${y(point.against ?? 0)}`).join(" L");

  return (
    <figure className="mt-7">
      <figcaption className="sr-only">{caption}</figcaption>
      {names && (
        <ul className="mb-3 flex flex-wrap gap-x-7 gap-y-2 font-mono text-sm text-zinc-600">
          <li className="flex items-center gap-2.5">
            <i className="w-6 border-t-2 border-black" />
            {names.value}
          </li>
          <li className="flex items-center gap-2.5">
            <i className="w-6 border-t-2 border-dashed border-zinc-500" />
            {names.against}
          </li>
        </ul>
      )}
      <div className="relative h-52 border-b border-zinc-300">
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <path
            d={`M${x(0)},100 L${line} L${x(data.length - 1)},100 Z`}
            className="fill-zinc-200"
          />
          <path
            d={`M${line}`}
            className="fill-none stroke-black"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
          {names && (
            <path
              d={`M${against}`}
              className="fill-none stroke-zinc-500"
              strokeWidth="2"
              strokeDasharray="5 4"
              vectorEffect="non-scaling-stroke"
            />
          )}
        </svg>
        <ol className="absolute inset-0 flex">
          {data.map((point, index) => {
            const isNamed = index === data.length - 1 || index === highest;
            return (
              <li key={point.label} className="min-w-0 flex-1">
                <Hint text={point.detail} className="group relative block h-full w-full">
                  <span className="absolute inset-y-0 left-1/2 w-px bg-zinc-400 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100" />
                  <span
                    className="absolute left-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 border-2 border-white bg-black"
                    style={{ top: `${y(point.value)}%` }}
                  />
                  <b
                    className={cn(
                      "absolute inset-x-0 -translate-y-8 text-center font-mono text-sm font-semibold text-zinc-950",
                      !isNamed &&
                        "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
                    )}
                    style={{ top: `${y(point.value)}%` }}
                  >
                    {point.value.toLocaleString("en")}
                  </b>
                </Hint>
              </li>
            );
          })}
        </ol>
      </div>
      <div className="mt-2 flex" aria-hidden="true">
        {data.map((point, index) => (
          <span
            key={point.label}
            className={cn(
              "min-w-0 flex-1 whitespace-nowrap text-center font-mono text-xs text-zinc-500",
              data.length > 6 && (data.length - 1 - index) % 2 === 1 && "invisible sm:visible"
            )}
          >
            {point.label}
          </span>
        ))}
      </div>
    </figure>
  );
}

// ─── What share? ─────────────────────────────────────────────────────────────

export interface Slice {
  label: string;
  value: number;
  /** A stroke colour and the matching background, such as "stroke-black bg-black". */
  look: string;
  /** Shown instead of the number. */
  text?: string;
}

/** Works best with two or three parts. */
export function Ring({
  slices,
  headline,
  note,
}: {
  slices: Slice[];
  headline: string;
  note: string;
}) {
  const total = Math.max(
    1,
    slices.reduce((sum, slice) => sum + slice.value, 0)
  );
  let start = 0;
  return (
    <div className="mt-7 flex flex-col gap-8 sm:flex-row sm:items-center sm:gap-14">
      <div className="relative h-52 w-52 shrink-0">
        <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden="true">
          {slices.map((slice) => {
            const share = (slice.value / total) * 100;
            const offset = -start;
            start += share;
            if (share === 0) return null;
            return (
              <circle
                key={slice.label}
                cx="50"
                cy="50"
                r="42"
                pathLength="100"
                fill="none"
                strokeWidth="14"
                // A sliver less than its share, so the parts don't touch.
                strokeDasharray={`${share === 100 ? 100 : Math.max(0.5, share - 1)} 100`}
                strokeDashoffset={offset}
                className={slice.look}
              />
            );
          })}
        </svg>
        <p className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <b className="font-sans text-4xl font-bold tracking-tight text-zinc-950">{headline}</b>
          <span className="font-mono text-xs text-zinc-500">{note}</span>
        </p>
      </div>
      <ul className="w-full max-w-md divide-y divide-zinc-200 border-y border-zinc-200">
        {slices.map((slice) => (
          <li key={slice.label} className="flex items-center gap-3 py-3 font-mono text-sm">
            <i className={cn("h-3 w-3 shrink-0", slice.look)} />
            <span className="text-zinc-600">{slice.label}</span>
            <b className="ml-auto font-semibold text-zinc-950">{slice.text ?? slice.value}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ─── Where do people drop out? ───────────────────────────────────────────────

export interface Step {
  label: string;
  value: number;
}

export function Funnel({ steps }: { steps: Step[] }) {
  const first = Math.max(1, steps[0].value);
  const lost = steps.map((step, index) => (index ? steps[index - 1].value - step.value : 0));
  const worst = Math.max(...lost);
  return (
    <ol className="mt-7 flex">
      {steps.map((step, index) => {
        const height = (step.value / first) * 100;
        const next = ((steps[index + 1]?.value ?? step.value) / first) * 100;
        const isLast = index === steps.length - 1;
        const isWorst = worst > 0 && lost[index] === worst;
        return (
          <li
            key={step.label}
            // The last step has no slope after it, so it takes half the room.
            className={cn("flex min-w-0 flex-col", isLast ? "flex-1" : "flex-[2]")}
          >
            <div className="flex h-44 items-end" aria-hidden="true">
              <span
                className={cn("bg-black", isLast ? "w-full" : "w-1/2")}
                style={{ height: `${height}%` }}
              />
              {/* The slope down to the next step. */}
              {!isLast && (
                <span
                  className="h-full w-1/2 bg-zinc-200"
                  style={{
                    clipPath: `polygon(0 ${100 - height}%, 100% ${100 - next}%, 100% 100%, 0 100%)`,
                  }}
                />
              )}
            </div>
            <div className="border-t border-zinc-300 pr-2 pt-3">
              <p className="font-sans text-[26px] font-bold leading-tight text-zinc-950">
                {percent(step.value / first)}
              </p>
              <p className="font-mono text-sm text-zinc-600">{step.label}</p>
              <p
                className={cn(
                  "mt-1 font-mono text-[13px]",
                  isWorst ? "font-medium text-[#92400e]" : "text-zinc-500"
                )}
              >
                {index === 0
                  ? plural(step.value, "person", "people")
                  : lost[index] === 0
                    ? "Nobody lost"
                    : `${isWorst ? "! " : ""}${lost[index]} lost`}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

// ─── How strong is each one? ─────────────────────────────────────────────────

const SHADES = [
  "bg-white text-zinc-950",
  "bg-grey-200 text-zinc-950",
  "bg-zinc-300 text-zinc-950",
  "bg-zinc-600 text-white",
  "bg-black text-white",
];

export interface Tile {
  label: string;
  /** From 0 to 1, or null when there is nothing to measure. */
  rate: number | null;
  note: string;
}

/** The darker the tile, the higher the share. */
export function HeatTiles({ tiles }: { tiles: Tile[] }) {
  return (
    <ul className="mt-5 grid grid-cols-3 gap-1 sm:grid-cols-6">
      {tiles.map(({ label, rate, note }) => (
        <li
          key={label}
          className={cn(
            "flex aspect-square flex-col border border-zinc-200 p-3 sm:p-4",
            SHADES[rate === null ? 0 : Math.min(4, Math.floor(rate * 5))]
          )}
        >
          <span className="font-mono text-xs sm:text-sm">{label}</span>
          <b className="mt-auto font-sans text-2xl font-bold tracking-tight sm:text-3xl">
            {rate === null ? "–" : percent(rate)}
          </b>
          <span className="font-mono text-xs">{note}</span>
        </li>
      ))}
    </ul>
  );
}

// ─── What is the mix made of? ────────────────────────────────────────────────

export interface Block {
  key: string;
  label: string;
  value: number;
}

const sum = (blocks: Block[]) => blocks.reduce((all, block) => all + block.value, 0);

/** Blocks sized by their share, with the biggest in black. Expects the biggest first. */
export function BlockMap({
  blocks,
  one = "person",
  many = "people",
}: {
  blocks: Block[];
  one?: string;
  many?: string;
}) {
  return (
    <div className="mt-5 flex h-80">
      <Blocks
        blocks={blocks}
        total={sum(blocks)}
        count={(value) => plural(value, one, many)}
        biggest={Math.max(...blocks.map((block) => block.value))}
      />
    </div>
  );
}

/** Splits the list into two halves of about the same weight, again and again. */
function Blocks({
  blocks,
  total,
  biggest,
  count,
  stacked = false,
}: {
  blocks: Block[];
  total: number;
  biggest: number;
  count: (value: number) => string;
  stacked?: boolean;
}): React.ReactNode {
  if (blocks.length === 1) {
    const [{ label, value }] = blocks;
    const share = percent(value / total);
    return (
      <Hint
        text={`${label}: ${share}, ${count(value)}`}
        className={cn(
          "flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden p-2.5 font-mono",
          value === biggest ? "bg-black text-white" : "bg-grey-200 text-zinc-950"
        )}
      >
        <span className="text-sm leading-tight">{label}</span>
        <b className="mt-auto font-sans text-xl font-bold leading-none sm:text-2xl sm:leading-none">
          {share}
        </b>
      </Hint>
    );
  }
  const half = sum(blocks) / 2;
  let cut = 1;
  while (cut < blocks.length - 1 && sum(blocks.slice(0, cut + 1)) <= half) cut++;
  return (
    <div className={cn("flex min-h-0 min-w-0 flex-1 gap-1", stacked && "flex-col")}>
      {[blocks.slice(0, cut), blocks.slice(cut)].map((part) => (
        <div
          key={part[0].key}
          className="flex min-h-0 min-w-0"
          style={{ flexGrow: sum(part), flexBasis: 0 }}
        >
          <Blocks blocks={part} total={total} biggest={biggest} count={count} stacked={!stacked} />
        </div>
      ))}
    </div>
  );
}

// ─── Which ones lead? ────────────────────────────────────────────────────────

/** A thin line to a marker, for long lists that solid bars would make heavy. */
export function Ranking({
  items,
}: {
  items: { key: string; label: React.ReactNode; value: number }[];
}) {
  const max = Math.max(1, ...items.map((item) => item.value));
  return (
    <ul className="mt-5 space-y-3.5">
      {items.map((item) => (
        <li
          key={item.key}
          className="grid grid-cols-[9.5rem_1fr] items-center gap-4 font-mono text-sm sm:grid-cols-[12rem_1fr]"
        >
          <span className="text-zinc-950">{item.label}</span>
          <span className="flex items-center">
            <span
              className="h-px bg-zinc-400" // Keeps room for the marker and its number after the longest line.
              style={{ width: `calc((100% - 3.5rem) * ${item.value / max})` }}
            />
            <span className="h-3 w-3 shrink-0 bg-black" />
            <b className="ml-2.5 w-0 font-semibold text-zinc-950">{item.value}</b>
          </span>
        </li>
      ))}
    </ul>
  );
}

// ─── How is a scale spread? ──────────────────────────────────────────────────

const SCALE = [
  "bg-zinc-200",
  "bg-zinc-300",
  "bg-zinc-400",
  "bg-zinc-500",
  "bg-zinc-700",
  "bg-black",
];

/** One bar for an ordered scale, light for the lowest. Up to six levels. */
export function ScaleBar({ levels }: { levels: Block[] }) {
  const total = Math.max(1, sum(levels));
  // Spread over the levels in use, so neighbours are easy to tell apart.
  const lightest = levels.length === 1 ? 5 : levels.length < SCALE.length ? 1 : 0;
  const shade = (index: number) =>
    SCALE[Math.round(lightest + (index / Math.max(1, levels.length - 1)) * (5 - lightest))];
  return (
    <div className="mt-6">
      <div className="flex h-14 gap-0.5" aria-hidden="true">
        {levels.map(
          (level, index) =>
            level.value > 0 && (
              <span key={level.key} className={shade(index)} style={{ flexGrow: level.value }} />
            )
        )}
      </div>
      <ul className="mt-4 flex flex-wrap gap-x-10 gap-y-3">
        {levels.map((level, index) => (
          <li key={level.key} className="flex items-center gap-2.5 font-mono text-sm text-zinc-600">
            <i className={cn("h-3 w-3", shade(index))} />
            {level.label}
            <b className="font-semibold text-zinc-950">{percent(level.value / total)}</b> (
            {level.value})
          </li>
        ))}
      </ul>
    </div>
  );
}

// ─── How does the make-up change month by month? ─────────────────────────────

export interface Stack {
  label: string;
  headline: string;
  detail: string;
  /** From the bottom up, in the same order as the names. */
  values: number[];
}

/** Full-height columns, each split into its parts. */
export function Stacks({
  data,
  names,
}: {
  data: Stack[];
  names: { label: string; look: string }[];
}) {
  return (
    <figure className="mt-7">
      <ul className="mb-6 flex flex-wrap gap-x-7 gap-y-2 font-mono text-sm text-zinc-600">
        {names.map(({ label, look }) => (
          <li key={label} className="flex items-center gap-2">
            <i className={cn("h-3 w-3", look)} />
            {label}
          </li>
        ))}
      </ul>
      <ol className="flex gap-2 sm:gap-5">
        {data.map((stack) => (
          <li key={stack.label} className="min-w-0 max-w-32 flex-1">
            <Hint text={stack.detail} className="block w-full">
              <b className="block text-center font-mono text-sm font-semibold text-zinc-950">
                {stack.headline}
              </b>
              <span className="mt-2 flex h-52 flex-col-reverse gap-0.5">
                {stack.values.map(
                  (value, index) =>
                    value > 0 && (
                      <span
                        key={names[index].label}
                        className={names[index].look}
                        style={{ flexGrow: value, flexBasis: 0 }}
                      />
                    )
                )}
              </span>
              <span className="mt-2 block text-center font-mono text-xs text-zinc-500">
                {stack.label}
              </span>
            </Hint>
          </li>
        ))}
      </ol>
    </figure>
  );
}

// ─── Is it enough? ───────────────────────────────────────────────────────────

export interface Goal {
  key: string;
  label: string;
  value: number;
  needed: number;
}

/** A bar for what there is, and an upright mark for what is needed. */
export function Goals({ items }: { items: Goal[] }) {
  const max = Math.max(1, ...items.flatMap((item) => [item.value, item.needed]));
  return (
    <ul className="mt-6 space-y-4">
      {items.map(({ key, label, value, needed }) => (
        <li
          key={key}
          className="grid grid-cols-[1fr_auto] items-center gap-x-5 gap-y-1.5 font-mono text-sm sm:grid-cols-[12rem_1fr_9rem]"
        >
          <span className="text-zinc-950">{label}</span>
          <span className="relative order-last col-span-2 h-5 bg-grey-200 sm:order-none sm:col-span-1">
            <span
              className="absolute inset-y-1 left-0 bg-black"
              style={{ width: `${(value / max) * 100}%` }}
            />
            {needed > 0 && (
              <span
                className="absolute -inset-y-1 w-[3px] -translate-x-full bg-zinc-500"
                style={{ left: `${(needed / max) * 100}%` }}
              />
            )}
          </span>
          <span
            className={cn(
              "text-right",
              value < needed ? "font-medium text-[#92400e]" : "text-zinc-500"
            )}
          >
            {value < needed ? `! ${value} of ${needed} needed` : `${value}, needs ${needed}`}
          </span>
        </li>
      ))}
    </ul>
  );
}

// ─── How long ago? ───────────────────────────────────────────────────────────

const LONGEST = 90;

/** A mark on a line from today, on the left, to 90 days ago or more. */
export function TimeAgo({ days, detail }: { days: number; detail: string }) {
  return (
    <Hint text={detail} className="relative block h-5 w-full">
      <span className="absolute inset-x-0 top-1/2 h-px bg-zinc-300" />
      <span
        className="absolute top-1/2 h-3 w-3 -translate-y-1/2 bg-black"
        style={{ left: `calc((100% - 12px) * ${Math.min(1, days / LONGEST)})` }}
      />
    </Hint>
  );
}

export function TimeAgoScale() {
  return (
    <span className="flex justify-between font-mono text-xs text-zinc-500">
      <span>Today</span>
      <span>45 days ago</span>
      <span>90 or more</span>
    </span>
  );
}
