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
} from "./format";
import {
  Bars,
  type Fact,
  Facts,
  NeedsYou,
  Nothing,
  PersonLink,
  Row,
  Rows,
  Section,
  Soft,
  TextLink,
  Two,
} from "./parts";
import { Columns, PeoplePanel } from "./squares";

function ThisMonth({ month }: { month: ReflectionMonth }) {
  return (
    <PeoplePanel
      title={`${formatMonthLong(month.period)} reflections ${month.isOpen ? "close on" : "closed on"} ${formatDay(month.dueOn)}`}
      headline={`${month.sent} of ${month.eligible}`}
      note="members have sent theirs."
      parts={[
        { label: "approved", value: month.approved, look: "full" },
        { label: "waiting for review", value: month.waiting, look: "half" },
        { label: "sent back for changes", value: month.changes, look: "low" },
        { label: "not sent yet", value: month.eligible - month.sent, look: "empty" },
      ]}
    />
  );
}

export function GrowthOverview({ data }: { data: GrowthInsights }) {
  const { reflections, career, badges, certificates, recognitions } = data;
  const canAward = usePermission("badges.award");

  const facts: Fact[] = [];
  if (reflections) {
    facts.push({
      label: "usual wait for a review",
      value: usualDays(reflections.usualReviewDays),
    });
  }
  if (badges) {
    facts.push(
      {
        label: "badges given in 30 days",
        value: badges.awarded.current,
        change: badges.awarded,
      },
      {
        label: "of members have a badge",
        value: percent(badges.holderRate),
      }
    );
  }
  if (career) {
    facts.push({
      label: "career entries approved in 30 days",
      value: career.approved.current,
      change: career.approved,
    });
  }
  if (certificates && facts.length < 4) {
    facts.push({ label: "certificates published", value: certificates.published });
  }
  if (recognitions && facts.length < 4) {
    facts.push({ label: "on the Wall of Impact", value: recognitions.published });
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
            action: { label: "Start reviewing", href: "/admin/reflections" },
          },
          {
            count: career?.waiting ?? 0,
            title: ["Career entry to check", "Career entries to check"],
            note: `${waited(career?.oldestWaiting ?? null)}. They stay off profiles until approved.`,
            action: { label: "Check them", href: "/admin/career-progressions" },
          },
          {
            count: certificates?.pending ?? 0,
            title: ["Certificate not published", "Certificates not published"],
            note: "The people they are for can't see them yet.",
            action: { label: "Finish them", href: "/admin/certificates" },
          },
          {
            count: recognitions?.drafts ?? 0,
            title: ["Wall of Impact draft", "Wall of Impact drafts"],
            note: "Written, but not on the wall yet.",
            action: { label: "Open drafts", href: "/admin/recognitions" },
          },
        ]}
      />

      {facts.length > 0 && <Facts items={facts} />}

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
                  <Row
                    key={person.username}
                    className="grid-cols-[1fr_auto] sm:grid-cols-[1.2fr_1.4fr_110px]"
                  >
                    <Two title={<PersonLink person={person} />} note={`@${person.username}`} />
                    <Soft className="order-last col-span-2 sm:order-none sm:col-span-1">
                      {plural(person.approved, "approved contribution")}
                    </Soft>
                    <span className="text-right">
                      {canAward && <TextLink href="/admin/badges">Give a badge</TextLink>}
                    </span>
                  </Row>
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
              caption="The last six months."
              one="badge"
              many="badges"
              data={badges.awardedByMonth.map((month) => ({
                label: formatMonth(month.month),
                value: month.count,
                detail: `${plural(month.count, "badge")} in ${formatMonthLong(month.month)}`,
              }))}
            />
          </Section>

          {badges.latest.length > 0 && (
            <Section title="Recently recognised">
              <Rows>
                {badges.latest.map((award) => (
                  <Row key={`${award.username}-${award.badge}`} className="grid-cols-[1fr_auto]">
                    <Two title={<PersonLink person={award} />} note={`${award.badge} badge`} />
                    <Soft>{ago(award.awardedAt)}</Soft>
                  </Row>
                ))}
              </Rows>
            </Section>
          )}
        </>
      )}
    </>
  );
}
