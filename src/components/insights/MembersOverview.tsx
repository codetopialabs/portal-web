"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import type { Bucket, MembersInsights } from "@/types/insights.types";
import { ago, formatDay, formatMonthLong, percent, plural, waited } from "./format";
import {
  Bars,
  Facts,
  Flag,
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
import { Columns } from "./squares";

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
      <fieldset className="mt-4 flex flex-wrap gap-2">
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
                ? "border-black bg-black text-white"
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
      <NeedsYou
        items={[
          {
            count: flags.updated,
            title: ["Flagged member fixed their profile", "Flagged members fixed their profiles"],
            note: `Check the change and clear the flag. ${waited(flags.oldestUpdated)}.`,
            action: { label: "Review flags", href: listUrl("flagged") },
          },
          {
            count: people.notSetUp,
            title: ["Member hasn't finished setting up", "Members haven't finished setting up"],
            note: "They confirmed their email but stopped there.",
            action: { label: "See who", href: listUrl("not_set_up") },
          },
          {
            count: people.unconfirmed,
            title: ["Member never confirmed their email", "Members never confirmed their email"],
            note: "They can't use the portal until they do.",
            action: { label: "See who", href: listUrl("unverified") },
          },
          {
            count: people.dormant,
            title: ["Member has gone quiet", "Members have gone quiet"],
            note: "They haven't signed in for 15 days or more. A message could bring them back.",
            action: { label: "See who", href: listUrl("dormant") },
          },
        ]}
      />

      <Section title="New members each week">
        <Columns
          caption="The last 12 weeks."
          one="person"
          many="people"
          data={people.joinedByWeek.map((week) => ({
            label: formatDay(week.weekStart),
            value: week.count,
            detail: `${week.count} joined in the week of ${formatDay(week.weekStart)}`,
          }))}
        />
        <Facts
          items={[
            { label: "members", value: people.total },
            { label: "joined in 30 days", value: people.new.current, change: people.new },
            { label: "finished setting up", value: percent(people.setUpRate) },
            {
              label: "connected to Discord",
              value: percent(people.total ? people.discordConnected / people.total : null),
            },
            { label: "suspended", value: people.suspended },
          ]}
        />
      </Section>

      {visits.since && weeks.length > 1 && (
        <Section title="Members who opened the portal each week">
          <Columns
            caption={`Each person counts once a week. We started counting on ${formatDay(visits.since)}, and people can turn this off in their privacy settings.`}
            one="person"
            many="people"
            data={visits.weekly.map((week) => ({
              label: formatDay(week.weekStart),
              value: week.count,
              detail: `${plural(week.count, "member")} in the week of ${formatDay(week.weekStart)}`,
            }))}
          />
          <Facts
            items={[
              { label: "in the last 7 days", value: visits.last7Days },
              { label: "in the last 30 days", value: visits.last30Days },
            ]}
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
              <Row
                key={person.username}
                className="grid-cols-[1fr_auto] sm:grid-cols-[1.2fr_1.4fr_110px]"
              >
                <Two title={<PersonLink person={person} manage />} note={`@${person.username}`} />
                <span className="order-last col-span-2 sm:order-none sm:col-span-1">
                  {person.isOnboarded ? <Soft>Set up</Soft> : <Flag>Not set up yet</Flag>}
                </span>
                <Soft className="text-right">{ago(person.joinedAt)}</Soft>
              </Row>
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
