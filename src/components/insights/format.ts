import type { Change } from "@/types/insights.types";

// Plain dates have no time zone, so they are read and shown in UTC.
const month = new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" });
const monthLong = new Intl.DateTimeFormat("en-GB", { month: "long", timeZone: "UTC" });
const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

export const formatMonth = (date: string) => month.format(new Date(date));
export const formatMonthLong = (date: string) => monthLong.format(new Date(date));
export const formatDay = (date: string) => day.format(new Date(date));

export const plural = (count: number, one: string, many = `${one}s`) =>
  `${count.toLocaleString("en")} ${count === 1 ? one : many}`;

export const percent = (rate: number | null) =>
  rate === null ? "None yet" : `${Math.round(rate * 100)}%`;

export const daysSince = (date: string) =>
  Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 86_400_000));

export function ago(date: string): string {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 60_000));
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${plural(minutes, "minute")} ago`;
  if (minutes < 1440) return `${plural(Math.floor(minutes / 60), "hour")} ago`;
  return `${plural(daysSince(date), "day")} ago`;
}

export function waited(oldest: string | null): string {
  if (!oldest) return "";
  const days = daysSince(oldest);
  return days === 0 ? "New today" : `The oldest has waited ${plural(days, "day")}`;
}

export const usualDays = (days: number | null) =>
  days === null ? "None yet" : days < 1 ? "Under a day" : plural(days, "day");

/** Something nobody has looked at for a week needs attention more than new work does. */
export const waitingTone = (oldest: string | null) =>
  oldest && daysSince(oldest) >= 7 ? ("urgent" as const) : ("soon" as const);

export function describeChange({ current, previous }: Change) {
  const difference = current - previous;
  if (difference === 0) return { direction: "same" as const, text: "Same as the 30 days before" };
  return {
    direction: difference > 0 ? ("up" as const) : ("down" as const),
    text: `${Math.abs(difference)} ${difference > 0 ? "more" : "fewer"} than the 30 days before`,
  };
}

const monthYear = new Intl.DateTimeFormat("en-GB", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
export const formatMonthYear = (date: string) => monthYear.format(new Date(date));

/** "Jan", or "Jan 26" when the months cover more than a year. */
export const formatShortMonth = (date: string, months: string[]) =>
  months.length > 12 ? `${formatMonth(date)} ${date.slice(2, 4)}` : formatMonth(date);
