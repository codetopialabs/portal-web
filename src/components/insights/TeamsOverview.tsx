"use client";

import { usePermission } from "@/hooks/usePermission";
import type { TeamRow, TeamsInsights } from "@/types/insights.types";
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

function Health({ team }: { team: TeamRow }) {
  if (team.health === "NO_LEAD") return <Flag>Needs a lead</Flag>;
  if (team.health === "UNDERSTAFFED") {
    return <Flag>{team.minActiveMembers - team.activeMembers} more active needed</Flag>;
  }
  if (team.approved + team.waiting === 0) return <Flag>Quiet this month</Flag>;
  return <Soft className="text-[13px]">{team.waiting} waiting</Soft>;
}

export function TeamsOverview({ data: { communityTeams, repos } }: { data: TeamsInsights }) {
  const canManage = usePermission("admin.panel.access");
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

  const { teams, waiting, waitingOverWeek, oldestWaiting } = communityTeams;
  const size = squareSize(Math.max(...teams.map((team) => team.approved + team.waiting), 1), 40);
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
            action: { label: "See which teams", href: "#teams" },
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
            count: communityTeams.withoutTeam,
            title: ["Member isn't in a team", "Members aren't in a team"],
            note: "They finished setting up but have no main team yet.",
          },
          repoTodo,
        ]}
      />

      <div id="teams" className="scroll-mt-6">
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
          <Facts
            items={[
              {
                label: "approved in 30 days",
                value: communityTeams.approved.current,
                change: communityTeams.approved,
              },
              {
                label: "usual wait for a review",
                value: usualDays(communityTeams.usualReviewDays),
              },
              { label: "people contributed in 90 days", value: communityTeams.contributors },
              ...(repos ? [{ label: "GitHub repos tracked", value: repos.tracked }] : []),
            ]}
          />
        </Section>
      </div>

      <Section title="Approved work each month">
        <Columns
          caption="All teams together."
          one="contribution"
          many="contributions"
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
              <Row key={person.username} className="grid-cols-[1fr_auto]">
                <Two title={<PersonLink person={person} />} note={`@${person.username}`} />
                <Soft>{plural(person.approved, "contribution")}</Soft>
              </Row>
            ))}
          </Rows>
        )}
      </Section>
    </>
  );
}
