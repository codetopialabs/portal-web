"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import type { Bucket, MembersInsights } from "@/types/insights.types";
import { ago, formatDay, formatMonthLong, percent, plural, waited } from "./format";
import {
  Bars,
  Columns,
  NeedsYou,
  Nothing,
  PersonLink,
  Rows,
  Section,
  Stats,
  Tag,
  TextLink,
} from "./parts";

const SOURCES: Record<string, string> = {
  friend_referral: "A friend",
  social_media: "Social media",
  discord_discovery: "Discord",
  online_search: "Online search",
  event_hackathon: "An event",
  newsletter_blog: "A newsletter or blog",
};

const DISCIPLINES: Record<string, string> = {
  software_engineering: "Software engineering",
  ux_ui_design: "Design",
  data_science: "Data science",
  ml_ai: "Machine learning",
  cybersecurity: "Security",
  cloud_devops: "Cloud and DevOps",
  product_management: "Product",
  hardware_embedded: "Hardware",
  robotics_iot: "Robotics",
  mobile_development: "Mobile",
  qa_testing: "Testing",
  technical_writing: "Technical writing",
};

const listUrl = (status: string) => `/admin/members?status=${status}`;

function WhoTheyAre({ people }: { people: NonNullable<MembersInsights["people"]> }) {
  const views: { name: string; buckets: Bucket[]; labels: Record<string, string> }[] = [
    { name: "How they found us", buckets: people.bySource, labels: SOURCES },
    { name: "What they do", buckets: people.byDiscipline, labels: DISCIPLINES },
    { name: "Experience", buckets: people.byExperience, labels: {} },
  ];
  const [shown, setShown] = useState(0);
  const { buckets, labels } = views[shown];
  const total = buckets.reduce((sum, bucket) => sum + bucket.count, 0);

  return (
    <Section title="Who our members are" note="From what people told us when they set up.">
      <fieldset className="mb-3 flex flex-wrap gap-2">
        <legend className="sr-only">Choose what to show</legend>
        {views.map((view, index) => (
          <button
            key={view.name}
            type="button"
            aria-pressed={index === shown}
            onClick={() => setShown(index)}
            className={cn(
              "border px-3.5 py-2 font-mono text-sm font-medium transition-colors",
              index === shown
                ? "border-[var(--app)] bg-[var(--app)] text-white"
                : "border-grey-300 bg-white text-zinc-700 hover:border-zinc-950"
            )}
          >
            {view.name}
          </button>
        ))}
      </fieldset>
      {total === 0 ? (
        <Nothing>Nobody has answered this yet.</Nothing>
      ) : (
        <Bars
          data={buckets.map(({ value, label, count }) => ({
            key: value ?? "none",
            label: label ?? (value === "other" ? "Something else" : (labels[value ?? ""] ?? value)),
            value: count,
            text: percent(count / total),
            note: `(${count})`,
          }))}
        />
      )}
    </Section>
  );
}

export function MembersOverview({ data: { people, roles } }: { data: MembersInsights }) {
  return (
    <>
      {people && <People people={people} />}
      {roles && (
        <Section title="Roles" action={{ label: "Open Roles", href: "/admin/roles" }}>
          <Bars
            data={roles.map((role) => ({
              key: role.name,
              label: role.displayName,
              value: role.memberCount,
              text: plural(role.memberCount, "person", "people"),
            }))}
          />
        </Section>
      )}
    </>
  );
}

function People({ people }: { people: NonNullable<MembersInsights["people"]> }) {
  const { visits, firstSteps, flags } = people;
  const weeks = visits.weekly.filter((week) => week.count > 0);

  return (
    <>
      <Stats
        items={[
          { label: "Members", value: people.total, note: `${people.suspended} suspended` },
          { label: "Joined in the last 30 days", value: people.new.current, change: people.new },
          visits.since
            ? {
                label: "Opened the portal this week",
                value: visits.last7Days,
                note: `${visits.last30Days} in the last 30 days`,
              }
            : {
                label: "Opened the portal this week",
                value: "No data yet",
                note: "Counting starts with the first visit",
              },
          {
            label: "Connected to Discord",
            value: percent(people.total ? people.discordConnected / people.total : null),
            note: `${people.discordConnected} of ${plural(people.total, "member")}`,
          },
        ]}
      />

      <NeedsYou
        items={[
          {
            count: flags.updated,
            title: ["Flagged member fixed their profile", "Flagged members fixed their profiles"],
            note: `Check the change and clear the flag. ${waited(flags.oldestUpdated)}.`,
            tone: "urgent",
            action: { label: "Review flags", href: listUrl("flagged") },
          },
          {
            count: people.notSetUp,
            title: ["Member hasn't finished setting up", "Members haven't finished setting up"],
            note: "They confirmed their email but stopped there.",
            tone: "soon",
            action: { label: "See who", href: listUrl("not_set_up") },
          },
          {
            count: people.unconfirmed,
            title: ["Member never confirmed their email", "Members never confirmed their email"],
            note: "They can't use the portal until they do.",
            tone: "soon",
            action: { label: "See who", href: listUrl("unverified") },
          },
          {
            count: people.dormant,
            title: ["Member has gone quiet", "Members have gone quiet"],
            note: "They haven't signed in for 15 days or more. A message could bring them back.",
            tone: "info",
            action: { label: "See who", href: listUrl("dormant") },
          },
        ]}
      />

      <Section title="New members each week" note="The last 12 weeks. This week isn't over yet.">
        <Columns
          caption="New members each week"
          data={people.joinedByWeek.map((week) => ({
            label: formatDay(week.weekStart),
            value: week.count,
            detail: `${plural(week.count, "person", "people")} joined in the week of ${formatDay(week.weekStart)}`,
          }))}
        />
      </Section>

      {visits.since && weeks.length > 1 && (
        <Section
          title="Members who opened the portal each week"
          note={`Each person counts once a week. We started counting on ${formatDay(visits.since)}, and people can turn this off in their privacy settings.`}
        >
          <Columns
            caption="Members who opened the portal each week"
            data={visits.weekly.map((week) => ({
              label: formatDay(week.weekStart),
              value: week.count,
              detail: `${plural(week.count, "member")} in the week of ${formatDay(week.weekStart)}`,
            }))}
          />
        </Section>
      )}

      <Section
        title="How far new members get"
        note="People who joined in the last 90 days. The biggest drop is the step to fix."
      >
        {firstSteps.joined === 0 ? (
          <Nothing>Nobody has joined in the last 90 days.</Nothing>
        ) : (
          <Bars
            data={[
              { label: "Joined", value: firstSteps.joined },
              { label: "Confirmed their email", value: firstSteps.confirmed },
              { label: "Finished setting up", value: firstSteps.setUp },
              { label: "Took part", value: firstSteps.tookPart },
            ].map((step) => ({
              ...step,
              key: step.label,
              of: firstSteps.joined,
              text: percent(step.value / firstSteps.joined),
              note: `(${step.value})`,
            }))}
          />
        )}
        <p className="mt-2 font-mono text-xs text-zinc-500">
          Taking part means sending a reflection or a contribution.
        </p>
      </Section>

      <Section
        title="Do new members stay?"
        note="For each month people joined in: how many were here in the last 30 days."
      >
        <Bars
          data={people.stillAround.map((month) => ({
            key: month.month,
            label: formatMonthLong(month.month),
            value: month.seen,
            of: month.joined || 1,
            text: month.joined === 0 ? "Nobody joined" : percent(month.rate),
            note: month.joined === 0 ? undefined : `(${month.seen} of ${month.joined})`,
          }))}
        />
      </Section>

      <WhoTheyAre people={people} />

      <Section title="Just joined">
        {people.latest.length === 0 ? (
          <Nothing>Nobody has joined yet.</Nothing>
        ) : (
          <Rows>
            {people.latest.map((person) => (
              <li
                key={person.username}
                className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-3.5"
              >
                <span>
                  <PersonLink person={person} manage />
                  <span className="ml-2 font-mono text-sm text-zinc-500">@{person.username}</span>
                </span>
                <span className="flex items-center gap-4 font-mono text-sm text-zinc-500">
                  {person.isOnboarded ? (
                    <Tag tone="good">Set up</Tag>
                  ) : (
                    <Tag tone="careful">Not set up</Tag>
                  )}
                  {ago(person.joinedAt)}
                </span>
              </li>
            ))}
          </Rows>
        )}
        <p className="mt-3">
          <TextLink href={listUrl("new")}>Everyone who joined in the last 30 days</TextLink>
        </p>
      </Section>
    </>
  );
}
