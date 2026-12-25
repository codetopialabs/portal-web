"use client";

import { usePermission } from "@/hooks/usePermission";
import type { TeamRow, TeamsInsights } from "@/types/insights.types";
import { BlockMap, Goals, LineChart, Ranking } from "./charts";
import { formatMonth, formatMonthLong, plural, usualDays, waited } from "./format";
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
  type Todo,
  Two,
} from "./parts";
import { Columns, SquareRow, squareSize } from "./squares";
import { type Tab, Tabs } from "./Tabs";

type Numbers = NonNullable<TeamsInsights["communityTeams"]>;

function Health({ team }: { team: TeamRow }) {
  if (team.health === "NO_LEAD") return <Flag>Needs a lead</Flag>;
  if (team.health === "UNDERSTAFFED") {
    return <Flag>{team.minActiveMembers - team.activeMembers} more active needed</Flag>;
  }
  if (team.approved + team.waiting === 0) return <Flag>Quiet this month</Flag>;
  return <Soft className="text-[13px]">{team.waiting} waiting</Soft>;
}

export function TeamsOverview({ data: { communityTeams, repos } }: { data: TeamsInsights }) {
  const repoTodo: Todo = {
    count: repos?.tracked === 0 ? 1 : 0,
    title: ["Step left: choose GitHub repos", "Steps left"],
    note: "No repo is tracked, so members' code doesn't show on their profiles.",
    action: { label: "Choose repos", href: "/admin/github-repos" },
  };

  if (!communityTeams) {
    return repos ? (
      <>
        <NeedsYou items={[repoTodo]} />
        <Facts items={[{ label: "GitHub repos tracked", value: repos.tracked }]} />
      </>
    ) : (
      <Nothing>There are no numbers for your part of this app yet.</Nothing>
    );
  }

  const tabs: Tab[] = [
    { key: "now", label: "Now", content: <Now numbers={communityTeams} repoTodo={repoTodo} /> },
    { key: "teams", label: "Team by team", content: <TeamByTeam teams={communityTeams.teams} /> },
    { key: "work", label: "Work", content: <Work numbers={communityTeams} /> },
    { key: "people", label: "People", content: <Contributors numbers={communityTeams} /> },
  ];
  return <Tabs label="Parts of this overview" tabs={tabs} />;
}

function Now({ numbers, repoTodo }: { numbers: Numbers; repoTodo: Todo }) {
  const canManage = usePermission("admin.panel.access");
  const { teams, waiting, waitingOverWeek, oldestWaiting } = numbers;
  const noLead = teams.filter((team) => team.health === "NO_LEAD");
  const short = teams.filter((team) => team.health === "UNDERSTAFFED");
  const teamsPage = canManage ? { label: "Open teams", href: "/admin/departments" } : undefined;
  const names = (rows: TeamRow[]) => rows.map((team) => team.name).join(", ");

  return (
    <>
      <NeedsYou
        items={[
          {
            count: waiting,
            title: ["Contribution waiting for a review", "Contributions waiting for a review"],
            note: `${waited(oldestWaiting)}${waitingOverWeek ? `, and ${waitingOverWeek} for over a week` : ""}. Team leads review them.`,
            action: { label: "See which teams", href: "/apps/teams?tab=teams" },
          },
          {
            count: noLead.length,
            title: ["Team has no lead", "Teams have no lead"],
            note: `${names(noLead)}. Nobody is there to review the work.`,
            action: teamsPage,
          },
          {
            count: short.length,
            title: ["Team is short of active members", "Teams are short of active members"],
            note: names(short),
            action: teamsPage,
          },
          {
            count: numbers.withoutTeam,
            title: ["Member isn't in a team", "Members aren't in a team"],
            note: "They finished setting up but have no main team yet.",
          },
          repoTodo,
        ]}
      />

      <Section title="Approved work each month">
        <Columns
          caption="All teams together."
          one="contribution"
          many="contributions"
          data={numbers.approvedByMonth.map((month) => ({
            label: formatMonth(month.month),
            value: month.count,
            detail: `${plural(month.count, "contribution")} approved in ${formatMonthLong(month.month)}`,
          }))}
        />
        <Facts
          items={[
            {
              label: "approved in 30 days",
              value: numbers.approved.current,
              change: numbers.approved,
            },
            { label: "usual wait for a review", value: usualDays(numbers.usualReviewDays) },
          ]}
        />
      </Section>
    </>
  );
}

// ─── Team by team ────────────────────────────────────────────────────────────

function TeamByTeam({ teams }: { teams: TeamRow[] }) {
  const size = squareSize(Math.max(...teams.map((team) => team.approved + team.waiting), 1), 40);
  return (
    <>
      <Section
        title="This month, team by team"
        note={`A filled square is ${size === 1 ? "an approved contribution" : `up to ${size} approved contributions`}. An empty one is waiting for review.`}
        action={{ label: "Open Team health", href: "/admin/team-health" }}
      >
        {teams.length === 0 ? (
          <Nothing>No teams yet.</Nothing>
        ) : (
          <Rows>
            {teams.map((team) => (
              <Row key={team.slug} className="py-[18px] sm:grid-cols-[1fr_1.6fr_170px]">
                <Two
                  title={team.name}
                  note={`${team.lead ? `Led by ${team.lead.fullName}` : "No lead"}. ${plural(team.activeMembers, "active member")}`}
                />
                <SquareRow
                  filled={team.approved}
                  empty={team.waiting}
                  size={size}
                  detail={`${team.name}: ${team.approved} approved, ${team.waiting} waiting`}
                />
                <div className="sm:text-right">
                  <p className="font-mono text-[15px] text-zinc-950">{team.approved} approved</p>
                  <Health team={team} />
                </div>
              </Row>
            ))}
          </Rows>
        )}
      </Section>
      {teams.length > 0 && (
        <Section
          title="Enough active people?"
          note="The bar is how many are active now. The upright mark is how many the team needs."
        >
          <Goals
            items={teams.map((team) => ({
              key: team.slug,
              label: team.name,
              value: team.activeMembers,
              needed: team.minActiveMembers,
            }))}
          />
        </Section>
      )}
    </>
  );
}

// ─── Work ────────────────────────────────────────────────────────────────────

function Work({ numbers }: { numbers: Numbers }) {
  const shares = numbers.teams
    .filter((team) => team.approved > 0)
    .map((team) => ({ key: team.slug, label: team.name, value: team.approved }))
    .sort((a, b) => b.value - a.value);
  return (
    <>
      <Section
        title="Sent in and approved"
        note="When the dashed line stays above the black one, reviews are falling behind."
      >
        <LineChart
          caption="Contributions sent in and approved, month by month"
          names={{ value: "Approved", against: "Sent in" }}
          data={numbers.approvedByMonth.map((month, index) => ({
            label: formatMonth(month.month),
            value: month.count,
            against: numbers.submittedByMonth[index].count,
            detail: `${formatMonthLong(month.month)}: ${month.count} approved, ${numbers.submittedByMonth[index].count} sent in`,
          }))}
        />
      </Section>
      <Section title="Where this month's approved work came from">
        {shares.length === 0 ? (
          <Nothing>No work has been approved yet this month.</Nothing>
        ) : (
          <BlockMap blocks={shares} one="contribution" many="contributions" />
        )}
      </Section>
    </>
  );
}

// ─── People ──────────────────────────────────────────────────────────────────

function Contributors({ numbers }: { numbers: Numbers }) {
  return (
    <Section title="Most approved work" note="In the last 90 days.">
      {numbers.topContributors.length === 0 ? (
        <Nothing>No approved work in the last 90 days.</Nothing>
      ) : (
        <Ranking
          items={numbers.topContributors.map((person) => ({
            key: person.username,
            label: <PersonLink person={person} />,
            value: person.approved,
          }))}
        />
      )}
      <Facts
        items={[
          { label: "people contributed in 90 days", value: numbers.contributors },
          { label: "members aren't in a team", value: numbers.withoutTeam },
        ]}
      />
    </Section>
  );
}
