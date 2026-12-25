"use client";

import Link from "next/link";
import type React from "react";
import { cn } from "@/lib/utils";
import type { Change, Person } from "@/types/insights.types";
import { describeChange } from "./format";
import { SquareBar } from "./squares";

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
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 className="font-sans text-[21px] font-bold tracking-tight text-zinc-950">{title}</h2>
        {action && <TextLink href={action.href}>{action.label}</TextLink>}
      </div>
      {note && <p className="mt-1 max-w-2xl font-mono text-sm text-zinc-500">{note}</p>}
      {children}
    </section>
  );
}

export function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      // Another site opens in its own tab, so nobody loses their place here.
      {...(href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
      className="shrink-0 font-mono text-sm font-medium text-zinc-950 underline decoration-zinc-400 underline-offset-4 hover:decoration-zinc-950"
    >
      {children}
    </Link>
  );
}

/** A list split by thin lines. Each child is a <Row>. */
export function Rows({ children }: { children: React.ReactNode }) {
  return <ul className="mt-4 divide-y divide-zinc-200 border-y border-zinc-200">{children}</ul>;
}

export function Row({ className, children }: { className: string; children: React.ReactNode }) {
  return <li className={cn("grid items-center gap-x-6 gap-y-2 py-4", className)}>{children}</li>;
}

/** A name with something about it underneath. */
export function Two({ title, note }: { title: React.ReactNode; note: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <p className="font-mono text-[15px] font-semibold text-zinc-950">{title}</p>
      <p className="font-mono text-sm text-zinc-500">{note}</p>
    </div>
  );
}

export function Soft({ className, children }: { className?: string; children: React.ReactNode }) {
  return <span className={cn("font-mono text-sm text-zinc-500", className)}>{children}</span>;
}

export function Nothing({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-4 border-y border-zinc-200 py-5 font-mono text-sm text-zinc-500">{children}</p>
  );
}

/** The one touch of colour: something here isn't right. */
export function Flag({ children }: { children: React.ReactNode }) {
  return <span className="font-mono text-[13px] font-medium text-[#92400e]">! {children}</span>;
}

// ─── Headline numbers ────────────────────────────────────────────────────────

export interface Fact {
  label: string;
  value: React.ReactNode;
  /** Compares the last 30 days with the 30 before. */
  change?: Change;
}

export function Facts({ items }: { items: Fact[] }) {
  return (
    <dl className="mt-9 flex flex-wrap gap-x-14 gap-y-5 border-t border-zinc-200 pt-6">
      {items.map(({ label, value, change }) => (
        <div key={label} className="flex flex-col-reverse justify-end">
          <dt className="font-mono text-sm text-zinc-500">
            {label}
            {change && <span className="block text-xs">{describeChange(change)}</span>}
          </dt>
          <dd className="font-sans text-[26px] font-bold leading-tight text-zinc-950">
            {typeof value === "number" ? value.toLocaleString("en") : value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

// ─── What needs doing ────────────────────────────────────────────────────────

export interface Todo {
  count: number;
  /** One item, then several: ["Account to look at", "Accounts to look at"]. */
  title: [string, string];
  note: string;
  /** Left out when there is no page to send people to. */
  action?: { label: string; href: string };
}

/** Write the most pressing first. Anything at zero is left out. */
export function NeedsYou({ items }: { items: Todo[] }) {
  const waiting = items.filter((item) => item.count > 0);
  return (
    <Section title="Needs you">
      {waiting.length === 0 ? (
        <Nothing>Nothing is waiting for you.</Nothing>
      ) : (
        <Rows>
          {waiting.map(({ count, title, note, action }) => (
            <Row
              key={title[1]}
              className="grid-cols-[52px_1fr] py-[18px] sm:grid-cols-[64px_1fr_auto]"
            >
              <span className="font-sans text-[32px] font-bold leading-none text-zinc-950">
                {count}
              </span>
              <Two title={count === 1 ? title[0] : title[1]} note={note} />
              {action && (
                <span className="col-start-2 sm:col-start-3">
                  <TextLink href={action.href}>{action.label}</TextLink>
                </span>
              )}
            </Row>
          ))}
        </Rows>
      )}
    </Section>
  );
}

// ─── Comparing ───────────────────────────────────────────────────────────────

export interface Bar {
  label: string;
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
        <Row key={bar.key} className="grid-cols-[1fr_auto] sm:grid-cols-[180px_1fr_130px]">
          <span className="font-mono text-[15px] font-semibold text-zinc-950">{bar.label}</span>
          <span className="order-last col-span-2 sm:order-none sm:col-span-1">
            <SquareBar
              share={bar.value / (bar.of || longest)}
              detail={`${bar.label}: ${bar.text}${bar.note ? ` ${bar.note}` : ""}`}
            />
          </span>
          <span className="text-right font-mono text-[15px] text-zinc-950">
            {bar.text} {bar.note && <Soft>{bar.note}</Soft>}
          </span>
        </Row>
      ))}
    </Rows>
  );
}

// ─── People ──────────────────────────────────────────────────────────────────

/** Links to the admin view of the member when that is allowed, else to the profile. */
export function PersonLink({ person, manage = false }: { person: Person; manage?: boolean }) {
  return (
    <Link
      href={manage ? `/admin/members/${person.username}` : `/@${person.username}`}
      className="hover:underline hover:underline-offset-4"
    >
      {person.fullName}
    </Link>
  );
}
