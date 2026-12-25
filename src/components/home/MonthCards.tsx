"use client";

import Image from "next/image";
import type React from "react";
import { formatDay, formatMonthLong, plural } from "@/components/insights/format";
import { Hint, Squares, squareNote, squareSize } from "@/components/insights/squares";
import { Illustration, type IllustrationName } from "@/components/ui/illustration";
import { cn } from "@/lib/utils";
import type { ContributionDay } from "@/services/teams.service";
import type { BadgeAward } from "@/types/badges.types";
import type { Streak } from "@/types/home.types";
import { BigNumber, Card } from "./Card";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const LOOKS = {
  visited: { square: "bg-black text-white", says: "you were here" },
  frozen: { square: "bg-zinc-400 text-white", says: "covered by a freeze" },
  missed: { square: "bg-grey-200 text-zinc-500", says: "not here" },
  ahead: { square: "text-zinc-400", says: "still to come" },
};

export function AttendanceCard({ streak: { today, visited, frozen } }: { streak: Streak }) {
  const month = today.slice(0, 7);
  const first = new Date(`${month}-01`);
  const length = new Date(
    Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)
  ).getUTCDate();
  const lookOf = (day: string): keyof typeof LOOKS => {
    if (visited.includes(day)) return "visited";
    if (frozen.includes(day)) return "frozen";
    // Today isn't over yet, so it is never shown as missed.
    return day < today ? "missed" : "ahead";
  };

  return (
    <Card title={formatMonthLong(today)}>
      <BigNumber value={visited.length}>of {plural(Number(today.slice(8)), "day")} here</BigNumber>
      <ol className="mt-5 grid max-w-72 grid-cols-7 gap-1" aria-label="Days you opened the portal">
        {WEEKDAYS.map((name) => (
          <li key={name} aria-hidden className="pb-1 text-center font-mono text-xs text-zinc-500">
            {name[0]}
          </li>
        ))}
        {Array.from({ length }, (_, index) => {
          const day = `${month}-${String(index + 1).padStart(2, "0")}`;
          const look = LOOKS[lookOf(day)];
          return (
            <li
              key={day}
              // The week starts on Monday, so the first day moves to its own column.
              style={index === 0 ? { gridColumnStart: ((first.getUTCDay() + 6) % 7) + 1 } : {}}
            >
              <Hint
                text={`${formatDay(day)}: ${look.says}`}
                className={cn(
                  "grid aspect-square w-full place-items-center font-mono text-xs",
                  look.square
                )}
              >
                {index + 1}
              </Hint>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}

/** In a card with nothing to count yet. The drawing stands on the card's edge. */
function Nothing({
  illustration,
  children,
}: {
  illustration: IllustrationName;
  children: React.ReactNode;
}) {
  return (
    <>
      <p className="mt-4 font-mono text-sm leading-relaxed text-zinc-500">{children}</p>
      <div className="-mb-5 mt-auto flex overflow-hidden pt-6 sm:-mb-6">
        <Illustration name={illustration} className="h-36 w-auto" />
      </div>
    </>
  );
}

const MOST_SQUARES = 60;

export function ContributionsCard({ days, href }: { days: ContributionDay[]; href?: string }) {
  const now = new Date();
  const keyOf = (date: Date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
  const totalOf = (month: string) =>
    days.reduce((sum, day) => sum + (day.date.startsWith(month) ? day.count : 0), 0);
  const current = totalOf(keyOf(now));
  const before = totalOf(keyOf(new Date(now.getFullYear(), now.getMonth() - 1, 1)));
  const size = squareSize(Math.max(current, before), MOST_SQUARES);

  const line = (label: string, count: number, colour: string) => (
    <div>
      <p className="flex justify-between font-mono text-sm text-zinc-500">
        {label} <span className="text-zinc-950">{count}</span>
      </p>
      <p className="mt-1.5 flex min-h-3 flex-wrap gap-1" aria-hidden>
        <Squares count={Math.ceil(count / size)} className={cn("h-3 w-3", colour)} />
      </p>
    </div>
  );

  return (
    <Card title="Contributions" link={href ? { label: "Add one", href } : undefined}>
      <BigNumber value={current}>this month</BigNumber>
      {current + before > 0 ? (
        <>
          <div className="mt-5 space-y-4">
            {line("This month", current, "bg-black")}
            {line("Last month", before, "bg-zinc-300")}
          </div>
          <p className="mt-auto pt-5 font-mono text-xs text-zinc-500">
            {squareNote(size, "contribution", "contributions")}
          </p>
        </>
      ) : (
        <Nothing illustration="growing">
          Approved work and merged pull requests are counted here.
        </Nothing>
      )}
    </Card>
  );
}

const MOST_BADGES = 4;

export function BadgesCard({ awards }: { awards: BadgeAward[] }) {
  const earned = awards.filter((award) => !award.isRevoked);
  // The ones the member put first, then the newest.
  const shown = [...earned]
    .sort(
      (a, b) =>
        (a.featuredRank ?? Number.POSITIVE_INFINITY) -
          (b.featuredRank ?? Number.POSITIVE_INFINITY) || b.awardedAt.localeCompare(a.awardedAt)
    )
    .slice(0, MOST_BADGES);

  return (
    <Card title="Badges" link={{ label: "See all", href: "/badges" }}>
      <BigNumber value={earned.length}>earned</BigNumber>
      {shown.length > 0 ? (
        <ul className="mt-5 space-y-3">
          {shown.map(({ id, badge, awardedAt }) => (
            <li key={id} className="flex items-center gap-3">
              <Image
                src={badge.imageUrl}
                alt=""
                width={36}
                height={36}
                className="h-9 w-9 shrink-0 object-contain"
              />
              <span className="min-w-0 flex-1 truncate font-mono text-sm font-medium">
                {badge.name}
              </span>
              <span className="shrink-0 font-mono text-sm text-zinc-500">
                {formatDay(awardedAt)}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <Nothing illustration="empty-box">
          You earn badges for things like finishing your profile and sending reflections.
        </Nothing>
      )}
    </Card>
  );
}
