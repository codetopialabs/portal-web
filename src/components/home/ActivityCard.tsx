"use client";

import { formatDay, formatMonth, plural } from "@/components/insights/format";
import { Hint } from "@/components/insights/squares";
import { cn } from "@/lib/utils";
import type { ContributionDay } from "@/services/teams.service";
import { Card } from "./Card";

const WEEKS = 26;
const DAY = 86_400_000;
/** From nothing to a very busy day. */
const SHADES = ["bg-grey-200", "bg-zinc-400", "bg-zinc-500", "bg-zinc-700", "bg-black"];

/** Whole weeks, Monday first, the last one holding today. */
function lastWeeks(): string[][] {
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const monday = today - ((new Date(today).getUTCDay() + 6) % 7) * DAY;
  return Array.from({ length: WEEKS }, (_, week) =>
    Array.from({ length: 7 }, (_, day) => monday + ((week - WEEKS + 1) * 7 + day) * DAY)
      .filter((time) => time <= today)
      .map((time) => new Date(time).toISOString().slice(0, 10))
  );
}

/** Half a year of work, one square per day. */
export function ActivityCard({ days, username }: { days: ContributionDay[]; username: string }) {
  const weeks = lastWeeks();
  const byDate = new Map(days.map((day) => [day.date, day]));
  const total = weeks.flat().reduce((sum, date) => sum + (byDate.get(date)?.count ?? 0), 0);

  return (
    <Card
      id="home-activity"
      title="My activity"
      link={{ label: "See each one", href: `/@${username}` }}
      wide
    >
      <p className="mt-1 font-mono text-sm text-zinc-500">
        {plural(total, "contribution")} in the last six months.
      </p>
      <div className="mt-6 grid grid-cols-[repeat(26,minmax(0,1fr))] gap-[3px] sm:gap-1">
        {weeks.map((week, index) => {
          const isNewMonth = index > 0 && week[0].slice(0, 7) !== weeks[index - 1][0].slice(0, 7);
          return (
            <div key={week[0]} className="space-y-[3px] sm:space-y-1">
              <p className="h-5 whitespace-nowrap font-mono text-xs text-zinc-500">
                {isNewMonth && formatMonth(week[0])}
              </p>
              {week.map((date) => {
                const day = byDate.get(date);
                return (
                  <Hint
                    key={date}
                    text={`${formatDay(date)}: ${day?.count ? plural(day.count, "contribution") : "nothing"}`}
                    className={cn("block aspect-square w-full", SHADES[day?.level ?? 0])}
                  />
                );
              })}
            </div>
          );
        })}
      </div>
      <p className="mt-auto flex items-center gap-1 pt-4 font-mono text-xs text-zinc-500">
        <span className="mr-1">Less</span>
        {SHADES.map((shade) => (
          <i key={shade} className={cn("h-2.5 w-2.5", shade)} />
        ))}
        <span className="ml-1">More</span>
      </p>
    </Card>
  );
}
