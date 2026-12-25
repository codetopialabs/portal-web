"use client";

import type { Bucket, MembersInsights } from "@/types/insights.types";
import {
  type Block,
  BlockMap,
  Funnel,
  HeatTiles,
  LineChart,
  Ranking,
  Ring,
  ScaleBar,
} from "./charts";
import { ago, formatDay, formatMonthLong, percent, plural, waited } from "./format";
import {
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
import { type Tab, Tabs } from "./Tabs";

type People = NonNullable<MembersInsights["people"]>;
type Roles = NonNullable<MembersInsights["roles"]>;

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

// From least to most experienced.
const LEVELS = [
  "complete_beginner",
  "learner",
  "practitioner",
  "intermediate",
  "advanced",
  "expert_senior",
];

const listUrl = (status: string) => `/admin/members?status=${status}`;

export function MembersOverview({ data: { people, roles } }: { data: MembersInsights }) {
  const tabs: Tab[] = [];
  if (people) {
    tabs.push(
      { key: "now", label: "Now", content: <Now people={people} /> },
      { key: "joining", label: "Joining", content: <Joining people={people} /> },
      { key: "activity", label: "Activity", content: <Activity people={people} /> },
      { key: "who", label: "Who they are", content: <WhoTheyAre people={people} /> }
    );
  }
  if (roles) tabs.push({ key: "roles", label: "Roles", content: <RolesHeld roles={roles} /> });
  return tabs.length > 0 && <Tabs label="Parts of this overview" tabs={tabs} />;
}

// ─── Now ─────────────────────────────────────────────────────────────────────

function Now({ people }: { people: People }) {
  const { flags } = people;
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
          ]}
        />
      </Section>
    </>
  );
}

// ─── Joining ─────────────────────────────────────────────────────────────────

function Joining({ people }: { people: People }) {
  const { firstSteps } = people;
  return (
    <>
      <Section
        title="How far new members get"
        note="People who joined in the last 90 days. Taking part means sending a reflection or a contribution."
      >
        {firstSteps.joined === 0 ? (
          <Nothing>Nobody has joined in the last 90 days.</Nothing>
        ) : (
          <Funnel
            steps={[
              { label: "Joined", value: firstSteps.joined },
              { label: "Confirmed email", value: firstSteps.confirmed },
              { label: "Finished setup", value: firstSteps.setUp },
              { label: "Took part", value: firstSteps.tookPart },
            ]}
          />
        )}
      </Section>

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

// ─── Activity ────────────────────────────────────────────────────────────────

function Activity({ people }: { people: People }) {
  const { visits } = people;
  const earlier = visits.last30Days - visits.last7Days;
  return (
    <>
      {visits.since ? (
        <>
          <Section
            title="Members here each week"
            note={`Each person counts once a week. Counted since ${formatDay(visits.since)}.`}
          >
            <LineChart
              caption="Members who opened the portal, week by week"
              data={visits.weekly.map((week) => ({
                label: formatDay(week.weekStart),
                value: week.count,
                detail: `${plural(week.count, "member")} in the week of ${formatDay(week.weekStart)}`,
              }))}
            />
          </Section>
          <Section title="When we last saw them">
            <Ring
              headline={percent(people.total ? visits.last7Days / people.total : null)}
              note="in the last 7 days"
              slices={[
                {
                  label: "In the last 7 days",
                  value: visits.last7Days,
                  look: "stroke-black bg-black",
                },
                {
                  label: "8 to 30 days ago",
                  value: earlier,
                  look: "stroke-zinc-500 bg-zinc-500",
                },
                {
                  label: "Longer ago, or they turned counting off",
                  value: Math.max(0, people.total - visits.last30Days),
                  look: "stroke-zinc-300 bg-zinc-300",
                },
              ]}
            />
          </Section>
        </>
      ) : (
        <Nothing>Visits show here once members start opening the portal.</Nothing>
      )}

      <Section
        title="Do new members stay?"
        note="Of the people who joined each month, how many were here in the last 30 days. Darker means more stayed."
      >
        <HeatTiles
          tiles={people.stillAround.map((month) => ({
            label: formatMonthLong(month.month),
            rate: month.joined === 0 ? null : month.rate,
            note: month.joined === 0 ? "Nobody joined" : `${month.seen} of ${month.joined}`,
          }))}
        />
      </Section>
    </>
  );
}

// ─── Who they are ────────────────────────────────────────────────────────────

const OTHER = "Something else";

function named(buckets: Bucket[], labels: Record<string, string>): Block[] {
  return buckets
    .filter((bucket) => bucket.count > 0)
    .map(({ value, label, count }) => ({
      key: value ?? "none",
      label: label ?? labels[value ?? ""] ?? OTHER,
      value: count,
    }));
}

/** Puts everything after the first few, and "other", in one last block. */
function withRest(blocks: Block[], most: number): Block[] {
  const known = blocks.filter((block) => block.key !== "other");
  const kept = known.slice(0, most);
  const rest = blocks
    .filter((block) => !kept.includes(block))
    .reduce((sum, block) => sum + block.value, 0);
  return rest ? [...kept, { key: "other", label: OTHER, value: rest }] : kept;
}

function WhoTheyAre({ people }: { people: People }) {
  const sources = withRest(named(people.bySource, SOURCES), 6);
  const disciplines = withRest(named(people.byDiscipline, DISCIPLINES), 7);
  const experience = named(people.byExperience, {});
  const levels = LEVELS.flatMap((level) => experience.find((block) => block.key === level) ?? []);
  const nobody = <Nothing>Nobody has answered this yet.</Nothing>;

  return (
    <>
      <Section title="How they found us" note="From what people told us when they set up.">
        {sources.length ? <BlockMap blocks={sources} /> : nobody}
      </Section>
      <Section title="Experience">{levels.length ? <ScaleBar levels={levels} /> : nobody}</Section>
      <Section title="What they do">
        {disciplines.length ? <Ranking items={disciplines} /> : nobody}
      </Section>
    </>
  );
}

// ─── Roles ───────────────────────────────────────────────────────────────────

function RolesHeld({ roles }: { roles: Roles }) {
  const held = roles.filter((role) => role.memberCount > 0);
  const empty = roles.filter((role) => role.memberCount === 0);
  return (
    <Section
      title="People in each role"
      action={{ label: "Open Roles", href: "/admin/roles" }}
      note={
        empty.length > 0 &&
        `Nobody has these yet: ${empty.map((role) => role.displayName).join(", ")}.`
      }
    >
      {held.length === 0 ? (
        <Nothing>Nobody has a role yet.</Nothing>
      ) : (
        <Ranking
          items={held
            .map((role) => ({ key: role.name, label: role.displayName, value: role.memberCount }))
            .sort((a, b) => b.value - a.value)}
        />
      )}
    </Section>
  );
}
