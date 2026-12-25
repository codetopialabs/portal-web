"use client";

import { Card } from "@/components/home/Card";
import { Button } from "@/components/ui/button";
import { Illustration } from "@/components/ui/illustration";
import { Skeleton } from "@/components/ui/skeleton";
import { useUpcomingEvents } from "@/hooks/useHome";
import type { CommunityEvent } from "@/types/home.types";

const SHOWN = 3;

// In the reader's own time zone, which the time says.
const month = new Intl.DateTimeFormat("en-GB", { month: "short" });
const day = new Intl.DateTimeFormat("en-GB", { day: "numeric" });
const weekday = new Intl.DateTimeFormat("en-GB", { weekday: "long" });
const time = new Intl.DateTimeFormat("en-GB", {
  hour: "numeric",
  minute: "2-digit",
  timeZoneName: "short",
});

export function UpcomingEvents() {
  const { data, isError, isFetching, refetch } = useUpcomingEvents();
  return (
    <Card
      title="Coming up"
      link={data && { label: "All events", href: data.pageUrl }}
      wide
      className="min-h-64"
    >
      {data && data.events.length > 0 ? (
        <ul className="mt-4 divide-y divide-zinc-200 border-t border-zinc-200">
          {data.events.slice(0, SHOWN).map((event) => (
            <EventRow key={event.id} event={event} />
          ))}
        </ul>
      ) : data ? (
        <Message illustration="waiting" title="Nothing planned yet">
          New events show up here as soon as they are announced.
        </Message>
      ) : isError ? (
        <Message illustration="oops" title="Events didn't load">
          <span className="block">Give it a moment, then try again.</span>
          <Button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="mt-4 h-11 px-6 font-mono"
          >
            {isFetching ? "Trying…" : "Try again"}
          </Button>
        </Message>
      ) : (
        <Skeleton className="mt-4 w-full flex-1" />
      )}
    </Card>
  );
}

function EventRow({ event }: { event: CommunityEvent }) {
  const starts = new Date(event.startsAt);
  const isOn = starts.getTime() <= Date.now();
  const action = isOn
    ? event.joinUrl && { href: event.joinUrl, label: event.isOnline ? "Join now" : "See the place" }
    : event.reserveUrl && { href: event.reserveUrl, label: "Save my spot" };

  return (
    <li className="flex flex-col gap-4 py-4 last:pb-0 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 gap-4">
        <span
          aria-hidden
          className="flex h-14 w-14 shrink-0 flex-col items-center justify-center bg-black text-white"
        >
          <b className="font-sans text-xl font-bold leading-none">{day.format(starts)}</b>
          <span className="mt-1 font-mono text-xs leading-none">{month.format(starts)}</span>
        </span>
        <div className="min-w-0 font-mono">
          <h3 className="font-sans text-[17px] font-bold leading-snug tracking-tight text-zinc-950">
            {event.title}
          </h3>
          <p className="text-sm text-zinc-700">
            <time dateTime={event.startsAt}>
              {isOn
                ? "On now"
                : `${weekday.format(starts)} ${day.format(starts)} ${month.format(starts)}, ${time.format(starts)}`}
            </time>
            , {event.isOnline ? "online" : "in person"}
          </p>
          <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-zinc-500">
            {event.description}
          </p>
        </div>
      </div>
      {action && (
        <Button
          asChild
          variant={isOn ? "default" : "outline"}
          className="h-11 shrink-0 rounded-none border-zinc-950 px-5 font-mono text-sm"
        >
          <a href={action.href} target="_blank" rel="noopener noreferrer">
            {action.label}
            <span className="sr-only">: {event.title} (opens in a new tab)</span>
          </a>
        </Button>
      )}
    </li>
  );
}

function Message({
  illustration,
  title,
  children,
}: {
  illustration: "waiting" | "oops";
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mt-4 flex flex-1 items-center gap-6 border-t border-zinc-200 pt-4">
      <Illustration name={illustration} className="h-auto w-28 shrink-0 sm:w-40" />
      <div className="min-w-0">
        <h3 className="font-sans text-lg font-bold tracking-tight text-zinc-950">{title}</h3>
        <div className="mt-1 font-mono text-sm leading-6 text-zinc-600">{children}</div>
      </div>
    </div>
  );
}
