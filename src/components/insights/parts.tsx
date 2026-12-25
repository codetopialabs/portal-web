"use client";

import { ArrowDown, ArrowRight, ArrowUp, CircleCheck } from "lucide-react";
import Link from "next/link";
import type React from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { Change, Person } from "@/types/insights.types";
import { describeChange } from "./format";

/* Charts take the app's own colour from --app, set on the page. */

export function Section({
  title,
  note,
  action,
  children,
}: {
  title: string;
  note?: React.ReactNode;
  action?: { label: string; href: string };
  children: React.ReactNode;
}) {
  return (
    <section>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
        <div>
          <h2 className="font-sans text-xl font-bold tracking-tight text-zinc-950">{title}</h2>
          {note && <p className="mt-1 max-w-2xl font-mono text-sm text-zinc-500">{note}</p>}
        </div>
        {action && <TextLink href={action.href}>{action.label}</TextLink>}
      </div>
      {children}
    </section>
  );
}

export function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="group inline-flex shrink-0 items-center gap-1.5 font-mono text-sm font-medium text-[var(--app)] hover:underline hover:underline-offset-4"
    >
      {children}
      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}

export function Rows({ children }: { children: React.ReactNode }) {
  return <ul className="divide-y divide-grey-200 border border-grey-200 bg-white">{children}</ul>;
}

export function Nothing({ children }: { children: React.ReactNode }) {
  return (
    <p className="border border-grey-200 bg-white px-5 py-6 font-mono text-sm text-zinc-500">
      {children}
    </p>
  );
}

// ─── Headline numbers ────────────────────────────────────────────────────────

export interface Stat {
  label: string;
  value: React.ReactNode;
  /** Compares the last 30 days with the 30 before. */
  change?: Change;
  /** More is neither good nor bad here, so the change gets no colour. */
  neutral?: boolean;
  note?: string;
}

export function Stats({ items }: { items: Stat[] }) {
  return (
    <dl className="flex flex-wrap gap-px border border-grey-200 bg-grey-200">
      {items.map(({ label, value, change, neutral, note }) => (
        <div
          key={label}
          className="flex grow basis-36 flex-col bg-white px-4 py-5 sm:px-5 lg:basis-48"
        >
          <dt className="font-mono text-sm text-zinc-500">{label}</dt>
          <dd className="mt-1 font-sans text-3xl font-bold tracking-tight text-zinc-950">
            {typeof value === "number" ? value.toLocaleString("en") : value}
          </dd>
          <dd className="mt-2 font-mono text-xs text-zinc-500">
            {change ? <ChangeNote change={change} neutral={neutral} /> : note}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function ChangeNote({ change, neutral }: { change: Change; neutral?: boolean }) {
  const { direction, text } = describeChange(change);
  if (direction === "same") return text;
  const Icon = direction === "up" ? ArrowUp : ArrowDown;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 font-medium",
        !neutral && (direction === "up" ? "text-success-700" : "text-error-700")
      )}
    >
      <Icon className="h-3 w-3 shrink-0" />
      {text}
    </span>
  );
}

// ─── What needs doing ────────────────────────────────────────────────────────

const TONES = {
  urgent: { row: "border-l-error-600", number: "text-error-700" },
  soon: { row: "border-l-warning-500", number: "text-warning-700" },
  info: { row: "border-l-info-500", number: "text-info-700" },
};

export interface Todo {
  count: number;
  /** One item, then several: ["Account to look at", "Accounts to look at"]. */
  title: [string, string];
  note: string;
  tone: keyof typeof TONES;
  /** Left out when there is no page to send people to. */
  action?: { label: string; href: string };
}

const TONE_ORDER = ["urgent", "soon", "info"];

export function NeedsYou({ items }: { items: Todo[] }) {
  const waiting = items
    .filter((item) => item.count > 0)
    .sort((a, b) => TONE_ORDER.indexOf(a.tone) - TONE_ORDER.indexOf(b.tone));

  return (
    <Section title="Needs you">
      {waiting.length === 0 ? (
        <p className="flex items-center gap-3 border border-success-200 bg-success-50 px-5 py-4 font-mono text-sm font-medium text-success-700">
          <CircleCheck className="h-4 w-4 shrink-0" />
          Nothing is waiting for you.
        </p>
      ) : (
        <Rows>
          {waiting.map(({ count, title, note, tone, action }) => (
            <li
              key={title[1]}
              className={cn(
                "grid grid-cols-[3.5rem_1fr] items-center gap-x-4 gap-y-3 border-l-4 px-5 py-4 sm:grid-cols-[3.5rem_1fr_auto]",
                TONES[tone].row
              )}
            >
              <span className={cn("font-sans text-3xl font-bold", TONES[tone].number)}>
                {count}
              </span>
              <div>
                <p className="font-mono text-sm font-semibold text-zinc-950">
                  {count === 1 ? title[0] : title[1]}
                </p>
                <p className="mt-0.5 font-mono text-sm text-zinc-500">{note}</p>
              </div>
              {action && (
                <span className="col-start-2 sm:col-start-3">
                  <TextLink href={action.href}>{action.label}</TextLink>
                </span>
              )}
            </li>
          ))}
        </Rows>
      )}
    </Section>
  );
}

// ─── Charts ──────────────────────────────────────────────────────────────────

export interface Column {
  label: string;
  value: number;
  /** Said when pointing at the column. */
  detail: string;
}

/** Change over time. The latest and highest columns carry their number, the
 * rest show it when pointed at. */
export function Columns({ data, caption }: { data: Column[]; caption: string }) {
  const max = Math.max(1, ...data.map((column) => column.value));
  const highest = data.findIndex((column) => column.value === max);
  return (
    <figure className="border border-grey-200 bg-white px-5 pb-4 pt-6">
      <ol className="flex h-44 items-stretch gap-1 border-b border-grey-300" aria-label={caption}>
        {data.map((column, index) => (
          <li key={column.label} className="flex min-w-0 flex-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  aria-label={column.detail}
                  className="group flex w-full flex-col items-center justify-end outline-none"
                >
                  <span
                    className={cn(
                      "mb-1.5 font-mono text-xs font-semibold text-zinc-950",
                      index !== highest &&
                        index !== data.length - 1 &&
                        "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
                    )}
                  >
                    {column.value}
                  </span>
                  <span
                    className="w-full max-w-6 bg-[var(--app)] transition-opacity group-hover:opacity-80 group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-zinc-950"
                    style={{ height: `${(column.value / max) * 82}%` }}
                  />
                </button>
              </TooltipTrigger>
              <TooltipContent>{column.detail}</TooltipContent>
            </Tooltip>
          </li>
        ))}
      </ol>
      <div className="mt-2 flex gap-1" aria-hidden="true">
        {data.map((column, index) => (
          <span
            key={column.label}
            className={cn(
              "min-w-0 flex-1 whitespace-nowrap text-center font-mono text-xs text-zinc-500",
              // Twelve dates don't fit on a phone, so every other one is shown there.
              data.length > 6 && index % 2 === 0 && "invisible sm:visible"
            )}
          >
            {column.label}
          </span>
        ))}
      </div>
    </figure>
  );
}

export interface Bar {
  label: React.ReactNode;
  key: string;
  value: number;
  /** What a full bar stands for. Left out: the longest bar in the list. */
  of?: number;
  text: string;
  note?: string;
}

export function Bars({ data }: { data: Bar[] }) {
  const longest = Math.max(1, ...data.map((bar) => bar.value));
  return (
    <Rows>
      {data.map((bar) => (
        <li
          key={bar.key}
          className="grid grid-cols-[1fr_auto] items-center gap-x-5 gap-y-2 px-5 py-3.5 sm:grid-cols-[13rem_1fr_9rem]"
        >
          <span className="font-mono text-sm font-medium text-zinc-950">{bar.label}</span>
          <span className="order-last col-span-2 h-2.5 bg-grey-100 sm:order-none sm:col-span-1">
            <span
              className="block h-full bg-[var(--app)]"
              style={{ width: `${Math.min(100, (bar.value / (bar.of || longest)) * 100)}%` }}
            />
          </span>
          <span className="text-right font-mono text-sm font-semibold text-zinc-950">
            {bar.text}
            {bar.note && <span className="ml-1.5 font-normal text-zinc-500">{bar.note}</span>}
          </span>
        </li>
      ))}
    </Rows>
  );
}

export interface Part {
  label: string;
  value: number;
  className: string;
}

/** Parts of one whole, named and counted underneath. */
export function PartsBar({ parts }: { parts: Part[] }) {
  return (
    <div>
      <div className="flex h-5 gap-0.5" aria-hidden="true">
        {parts
          .filter((part) => part.value > 0)
          .map((part) => (
            <span key={part.label} className={part.className} style={{ flexGrow: part.value }} />
          ))}
      </div>
      <ul className="mt-4 flex flex-wrap gap-x-7 gap-y-2">
        {parts.map((part) => (
          <li key={part.label} className="flex items-center gap-2 font-mono text-sm text-zinc-600">
            <span className={cn("h-3 w-3 shrink-0", part.className)} />
            <span className="font-semibold text-zinc-950">{part.value}</span>
            {part.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

// ─── People and tags ─────────────────────────────────────────────────────────

/** Links to the admin view of the member when that is allowed, else to the profile. */
export function PersonLink({ person, manage = false }: { person: Person; manage?: boolean }) {
  return (
    <Link
      href={manage ? `/admin/members/${person.username}` : `/@${person.username}`}
      className="font-mono text-sm font-semibold text-zinc-950 hover:underline hover:underline-offset-4"
    >
      {person.fullName}
    </Link>
  );
}

const TAGS = {
  good: "border-success-200 bg-success-50 text-success-700",
  careful: "border-warning-300 bg-warning-50 text-warning-700",
  bad: "border-error-200 bg-error-50 text-error-700",
  info: "border-info-200 bg-info-50 text-info-700",
  plain: "border-grey-200 bg-grey-100 text-zinc-700",
};

export function Tag({ tone, children }: { tone: keyof typeof TAGS; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center border px-2 py-0.5 font-mono text-xs font-medium",
        TAGS[tone]
      )}
    >
      {children}
    </span>
  );
}
