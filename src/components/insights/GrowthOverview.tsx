"use client";

import { usePermission } from "@/hooks/usePermission";
import type { GrowthInsights, ReflectionMonth } from "@/types/insights.types";
import { Ring, ScaleBar, Stacks } from "./charts";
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
import { type Tab, Tabs } from "./Tabs";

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
  const { reflections, badges, career, certificates, recognitions } = data;
  const tabs: Tab[] = [{ key: "now", label: "Now", content: <Now data={data} /> }];
  if (reflections) {
    tabs.push({
      key: "reflections",
      label: "Reflections",
      content: <Reflections reflections={reflections} />,
    });
  }
  if (badges) {
    tabs.push(
      { key: "badges", label: "Badges", content: <Badges badges={badges} /> },
      { key: "thank", label: "To thank", content: <ToThank badges={badges} /> }
    );
  }
  if (career || certificates || recognitions) {
    tabs.push({ key: "records", label: "Records", content: <Records data={data} /> });
  }
  return <Tabs label="Parts of this overview" tabs={tabs} />;
}

function Now({ data }: { data: GrowthInsights }) {
  const { reflections, career, certificates, recognitions } = data;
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
    </>
  );
}

// ─── Reflections ─────────────────────────────────────────────────────────────

function Reflections({ reflections }: { reflections: NonNullable<GrowthInsights["reflections"]> }) {
  return (
    <Section
      title="Who sends a reflection"
      note="Each column is everyone who could send one that month. The number on top is the share who did."
      action={{ label: "Open Reflections", href: "/admin/reflections" }}
    >
      {reflections.byMonth.length === 0 ? (
        <Nothing>No reflection month has opened yet.</Nothing>
      ) : (
        <Stacks
          names={[
            { label: "Approved", look: "bg-black" },
            { label: "Waiting for review", look: "bg-zinc-500" },
            { label: "Sent back for changes", look: "bg-zinc-400" },
            { label: "Not sent", look: "bg-zinc-200" },
          ]}
          data={reflections.byMonth.map((month) => ({
            label: formatMonth(month.period),
            headline: percent(month.rate),
            values: [
              month.approved,
              month.waiting,
              month.changes,
              Math.max(0, month.eligible - month.sent),
            ],
            detail: `${formatMonthLong(month.period)}${month.isOpen ? " so far" : ""}: ${month.sent} of ${month.eligible} sent one, ${month.approved} approved`,
          }))}
        />
      )}
      <Facts
        items={[
          { label: "usual wait for a review", value: usualDays(reflections.usualReviewDays) },
          { label: "waiting for a review now", value: reflections.waiting },
        ]}
      />
    </Section>
  );
}

// ─── Badges ──────────────────────────────────────────────────────────────────

type BadgeNumbers = NonNullable<GrowthInsights["badges"]>;

function Badges({ badges }: { badges: BadgeNumbers }) {
  const share = badges.holderRate ?? 0;
  return (
    <>
      <Section
        title="Members with a badge"
        action={{ label: "Open Badges", href: "/admin/badges" }}
      >
        <Ring
          headline={percent(share)}
          note="have a badge"
          slices={[
            {
              label: "Have at least one badge",
              value: share,
              text: plural(badges.holders, "member"),
              look: "stroke-black bg-black",
            },
            {
              label: "No badge yet",
              value: 1 - share,
              text: percent(1 - share),
              look: "stroke-zinc-300 bg-zinc-300",
            },
          ]}
        />
      </Section>
      <Section
        title="Badges given each month"
        note={`${plural(badges.active, "badge")} can be earned right now.`}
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
        <Facts
          items={[
            {
              label: "badges given in 30 days",
              value: badges.awarded.current,
              change: badges.awarded,
            },
          ]}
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
  );
}

// ─── To thank ────────────────────────────────────────────────────────────────

function ToThank({ badges }: { badges: BadgeNumbers }) {
  const canAward = usePermission("badges.award");
  return (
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
  );
}

// ─── Records ─────────────────────────────────────────────────────────────────

function Records({ data: { certificates, recognitions, career } }: { data: GrowthInsights }) {
  return (
    <>
      {certificates && (
        <Section
          title="Certificates"
          action={{ label: "Open Certificates", href: "/admin/certificates" }}
        >
          {certificates.pending + certificates.published + certificates.revoked === 0 ? (
            <Nothing>No certificates yet.</Nothing>
          ) : (
            <ScaleBar
              levels={[
                { key: "revoked", label: "Taken back", value: certificates.revoked },
                { key: "pending", label: "Not published yet", value: certificates.pending },
                { key: "published", label: "Published", value: certificates.published },
              ]}
            />
          )}
        </Section>
      )}
      {recognitions && (
        <Section
          title="Wall of Impact"
          action={{ label: "Open Wall of Impact", href: "/admin/recognitions" }}
        >
          {recognitions.drafts + recognitions.published === 0 ? (
            <Nothing>Nothing on the wall yet.</Nothing>
          ) : (
            <ScaleBar
              levels={[
                { key: "drafts", label: "Drafts", value: recognitions.drafts },
                { key: "published", label: "On the wall", value: recognitions.published },
              ]}
            />
          )}
        </Section>
      )}
      {career && (
        <Section
          title="Career entries"
          action={{ label: "Open Career progressions", href: "/admin/career-progressions" }}
        >
          <Facts
            items={[
              {
                label: "approved in 30 days",
                value: career.approved.current,
                change: career.approved,
              },
              { label: "waiting to be checked", value: career.waiting },
            ]}
          />
        </Section>
      )}
    </>
  );
}
