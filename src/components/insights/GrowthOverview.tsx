"use client";

import { usePermission } from "@/hooks/usePermission";
import type { GrowthInsights, ReflectionMonth } from "@/types/insights.types";
import {
  ago,
  formatDay,
  formatMonth,
  formatMonthLong,
  percent,
  plural,
  usualDays,
  waited,
  waitingTone,
} from "./format";
import {
  Bars,
  Columns,
  NeedsYou,
  Nothing,
  PartsBar,
  PersonLink,
  Rows,
  Section,
  type Stat,
  Stats,
  TextLink,
} from "./parts";

function ThisMonth({ month }: { month: ReflectionMonth }) {
  return (
    <section className="border border-grey-200 bg-white">
      <div className="border-t-4 border-[var(--app)] px-5 py-6 sm:px-8">
        <h2 className="font-mono text-sm text-zinc-500">
          {formatMonthLong(month.period)} reflections {month.isOpen ? "close on" : "closed on"}{" "}
          {formatDay(month.dueOn)}
        </h2>
        <p className="mb-6 mt-1 font-sans text-4xl font-bold tracking-tight text-zinc-950">
          {month.sent} of {month.eligible}
          <span className="ml-3 font-mono text-base font-normal tracking-normal text-zinc-500">
            members sent one
          </span>
        </p>
        <PartsBar
          parts={[
            { label: "approved", value: month.approved, className: "bg-success-600" },
            { label: "waiting for a review", value: month.waiting, className: "bg-warning-400" },
            { label: "sent back for changes", value: month.changes, className: "bg-error-500" },
            {
              label: "not sent",
              value: month.eligible - month.sent,
              className: "bg-grey-200",
            },
          ]}
        />
      </div>
    </section>
  );
}

export function GrowthOverview({ data }: { data: GrowthInsights }) {
  const { reflections, career, badges, certificates, recognitions } = data;
  const canAward = usePermission("badges.award");

  const stats: Stat[] = [];
  if (reflections) {
    stats.push({
      label: "Usual wait for a review",
      value: usualDays(reflections.usualReviewDays),
      note: "Reflections, last 90 days",
    });
  }
  if (badges) {
    stats.push(
      {
        label: "Badges given in 30 days",
        value: badges.awarded.current,
        change: badges.awarded,
      },
      {
        label: "Members with a badge",
        value: percent(badges.holderRate),
        note: plural(badges.holders, "person", "people"),
      }
    );
  }
  if (career) {
    stats.push({
      label: "Career entries approved",
      value: career.approved.current,
      change: career.approved,
    });
  }
  if (certificates && stats.length < 4) {
    stats.push({ label: "Certificates published", value: certificates.published });
  }
  if (recognitions && stats.length < 4) {
    stats.push({ label: "On the Wall of Impact", value: recognitions.published });
  }

  return (
    <>
      {reflections?.latest && <ThisMonth month={reflections.latest} />}

      <NeedsYou
        items={[
          {
            count: reflections?.waiting ?? 0,
            title: ["Reflection to review", "Reflections to review"],
            note: `${waited(reflections?.oldestWaiting ?? null)}.`,
            tone: waitingTone(reflections?.oldestWaiting ?? null),
            action: { label: "Start reviewing", href: "/admin/reflections" },
          },
          {
            count: career?.waiting ?? 0,
            title: ["Career entry to check", "Career entries to check"],
            note: `${waited(career?.oldestWaiting ?? null)}. They stay off profiles until approved.`,
            tone: waitingTone(career?.oldestWaiting ?? null),
            action: { label: "Check them", href: "/admin/career-progressions" },
          },
          {
            count: certificates?.pending ?? 0,
            title: ["Certificate not published", "Certificates not published"],
            note: "The people they are for can't see them yet.",
            tone: "soon",
            action: { label: "Finish them", href: "/admin/certificates" },
          },
          {
            count: recognitions?.drafts ?? 0,
            title: ["Wall of Impact draft", "Wall of Impact drafts"],
            note: "Written, but not on the wall yet.",
            tone: "info",
            action: { label: "Open drafts", href: "/admin/recognitions" },
          },
        ]}
      />

      {stats.length > 0 && <Stats items={stats} />}

      {reflections && (
        <Section
          title="Who sends a reflection"
          note="Out of everyone who could, each month."
          action={{ label: "Open Reflections", href: "/admin/reflections" }}
        >
          {reflections.byMonth.length === 0 ? (
            <Nothing>No reflection month has opened yet.</Nothing>
          ) : (
            <Bars
              data={reflections.byMonth.map((month) => ({
                key: month.period,
                label: `${formatMonthLong(month.period)}${month.isOpen ? " so far" : ""}`,
                value: month.sent,
                of: month.eligible || 1,
                text: percent(month.rate),
                note: `(${month.sent} of ${month.eligible})`,
              }))}
            />
          )}
        </Section>
      )}

      {badges && (
        <>
          <Section
            title="Good work nobody has thanked yet"
            note="Approved contributions in the last 90 days, but no badge or place on the Wall of Impact in that time."
          >
            {badges.notYetRecognised.length === 0 ? (
              <Nothing>Everyone with approved work has been recognised.</Nothing>
            ) : (
              <Rows>
                {badges.notYetRecognised.map((person) => (
                  <li
                    key={person.username}
                    className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-3.5"
                  >
                    <PersonLink person={person} />
                    <span className="flex items-center gap-5 font-mono text-sm text-zinc-500">
                      {plural(person.approved, "contribution")}
                      {canAward && <TextLink href="/admin/badges">Give a badge</TextLink>}
                    </span>
                  </li>
                ))}
              </Rows>
            )}
          </Section>

          <Section
            title="Badges given each month"
            note={`${plural(badges.active, "badge")} can be earned right now.`}
            action={{ label: "Open Badges", href: "/admin/badges" }}
          >
            <Columns
              caption="Badges given each month"
              data={badges.awardedByMonth.map((month) => ({
                label: formatMonth(month.month),
                value: month.count,
                detail: `${plural(month.count, "badge")} in ${formatMonthLong(month.month)}`,
              }))}
            />
          </Section>

          {badges.latest.length > 0 && (
            <Section title="Latest badges">
              <Rows>
                {badges.latest.map((award) => (
                  <li
                    key={`${award.username}-${award.badge}`}
                    className="grid gap-x-6 gap-y-1 px-5 py-3.5 sm:grid-cols-[1fr_1fr_8rem]"
                  >
                    <PersonLink person={award} />
                    <span className="font-mono text-sm text-zinc-700">{award.badge}</span>
                    <span className="font-mono text-sm text-zinc-500 sm:text-right">
                      {ago(award.awardedAt)}
                    </span>
                  </li>
                ))}
              </Rows>
            </Section>
          )}
        </>
      )}
    </>
  );
}
