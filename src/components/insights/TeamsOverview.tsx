"use client";

import { usePermission } from "@/hooks/usePermission";
import type { TeamRow, TeamsInsights } from "@/types/insights.types";
import { formatMonth, formatMonthLong, plural, usualDays, waited, waitingTone } from "./format";
import {
  Columns,
  NeedsYou,
  Nothing,
  PersonLink,
  Rows,
  Section,
  Stats,
  Tag,
  type Todo,
} from "./parts";

function TeamTag({ team }: { team: TeamRow }) {
  if (team.health === "NO_LEAD") return <Tag tone="bad">Needs a lead</Tag>;
  if (team.health === "UNDERSTAFFED") {
    return (
      <Tag tone="careful">{team.minActiveMembers - team.activeMembers} more active needed</Tag>
    );
  }
  return <Tag tone="good">Doing well</Tag>;
}

export function TeamsOverview({ data: { communityTeams, repos } }: { data: TeamsInsights }) {
  const canManage = usePermission("admin.panel.access");
  const repoTodo: Todo = {
    count: repos?.tracked === 0 ? 1 : 0,
    title: ["Step left: choose GitHub repos", "Steps left"],
    note: "No repo is tracked, so members' code doesn't show on their profiles.",
    tone: "info",
    action: { label: "Choose repos", href: "/admin/github-repos" },
  };

  if (!communityTeams) {
    return repos ? (
      <>
        <Stats items={[{ label: "GitHub repos tracked", value: repos.tracked }]} />
        <NeedsYou items={[repoTodo]} />
      </>
    ) : (
      <Nothing>There are no numbers for your part of this app yet.</Nothing>
    );
  }

  const { teams, waiting, waitingOverWeek, oldestWaiting } = communityTeams;
  const noLead = teams.filter((team) => team.health === "NO_LEAD");
  const short = teams.filter((team) => team.health === "UNDERSTAFFED");
  const teamsPage = canManage ? { label: "Open teams", href: "/admin/departments" } : undefined;
  const names = (rows: TeamRow[]) => rows.map((team) => team.name).join(", ");

  return (
    <>
      <Stats
        items={[
          {
            label: "Approved in the last 30 days",
            value: communityTeams.approved.current,
            change: communityTeams.approved,
          },
          {
            label: "People who contributed",
            value: communityTeams.contributors,
            note: "Approved work in the last 90 days",
          },
          {
            label: "Usual wait for a review",
            value: usualDays(communityTeams.usualReviewDays),
            note: "Half are faster, half slower",
          },
          repos
            ? { label: "GitHub repos tracked", value: repos.tracked, note: "Counted on profiles" }
            : { label: "Teams", value: teams.length },
        ]}
      />

      <NeedsYou
        items={[
          {
            count: waiting,
            title: ["Contribution waiting for a review", "Contributions waiting for a review"],
            note: `${waited(oldestWaiting)}${waitingOverWeek ? `, and ${waitingOverWeek} for over a week` : ""}. Team leads review them.`,
            tone: waitingTone(oldestWaiting),
            action: { label: "See which teams", href: "#teams" },
          },
          {
            count: noLead.length,
            title: ["Team has no lead", "Teams have no lead"],
            note: `${names(noLead)}. Nobody is there to review the work.`,
            tone: "urgent",
            action: teamsPage,
          },
          {
            count: short.length,
            title: ["Team is short of active members", "Teams are short of active members"],
            note: names(short),
            tone: "soon",
            action: teamsPage,
          },
          {
            count: communityTeams.withoutTeam,
            title: ["Member isn't in a team", "Members aren't in a team"],
            note: "They finished setting up but have no main team yet.",
            tone: "info",
          },
          repoTodo,
        ]}
      />

      <div id="teams" className="scroll-mt-6">
        <Section
          title="This month, team by team"
          action={{ label: "Open Team health", href: "/admin/team-health" }}
        >
          {teams.length === 0 ? (
            <Nothing>No teams yet.</Nothing>
          ) : (
            <Rows>
              {teams.map((team) => (
                <li
                  key={team.slug}
                  className="grid items-center gap-x-6 gap-y-2 px-5 py-4 sm:grid-cols-[1fr_7rem_7rem_12rem]"
                >
                  <div>
                    <p className="font-mono text-sm font-semibold text-zinc-950">{team.name}</p>
                    <p className="font-mono text-sm text-zinc-500">
                      {team.lead ? `Led by ${team.lead.fullName}` : "No lead"}. {team.activeMembers}{" "}
                      active
                    </p>
                  </div>
                  <p className="font-mono text-sm text-zinc-500">
                    <span className="mr-1.5 font-sans text-xl font-bold text-[var(--app)]">
                      {team.approved}
                    </span>
                    approved
                  </p>
                  <p className="font-mono text-sm text-zinc-500">
                    <span className="mr-1.5 font-sans text-xl font-bold text-zinc-950">
                      {team.waiting}
                    </span>
                    waiting
                  </p>
                  <span className="sm:justify-self-end">
                    <TeamTag team={team} />
                  </span>
                </li>
              ))}
            </Rows>
          )}
        </Section>
      </div>

      <Section title="Approved work each month" note="All teams together. This month isn't over.">
        <Columns
          caption="Approved contributions each month"
          data={communityTeams.approvedByMonth.map((month, index) => ({
            label: formatMonth(month.month),
            value: month.count,
            detail: `${formatMonthLong(month.month)}: ${month.count} approved, ${communityTeams.submittedByMonth[index].count} sent in`,
          }))}
        />
      </Section>

      <Section title="Most approved work" note="In the last 90 days.">
        {communityTeams.topContributors.length === 0 ? (
          <Nothing>No approved work in the last 90 days.</Nothing>
        ) : (
          <Rows>
            {communityTeams.topContributors.map((person) => (
              <li key={person.username} className="flex justify-between gap-4 px-5 py-3.5">
                <PersonLink person={person} />
                <span className="font-mono text-sm text-zinc-500">
                  {plural(person.approved, "contribution")}
                </span>
              </li>
            ))}
          </Rows>
        )}
      </Section>
    </>
  );
}
