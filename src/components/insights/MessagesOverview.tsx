"use client";

import type { MessagesInsights } from "@/types/insights.types";
import { LineChart, Ring } from "./charts";
import { ago, formatMonth, formatMonthLong, percent, plural } from "./format";
import { Facts, Nothing, Row, Rows, Section, Soft, TextLink, Two } from "./parts";
import { Columns, SquareBar } from "./squares";
import { Tabs } from "./Tabs";

type Emails = NonNullable<MessagesInsights["emails"]>;

export function MessagesOverview({ data: { emails, groups } }: { data: MessagesInsights }) {
  if (!emails) return <Nothing>There are no numbers for your part of this app yet.</Nothing>;
  return (
    <Tabs
      label="Parts of this overview"
      tabs={[
        { key: "now", label: "Now", content: <Now emails={emails} groups={groups} /> },
        { key: "sent", label: "Sent", content: <Sent emails={emails} /> },
        { key: "reach", label: "Reach", content: <Reach emails={emails} /> },
      ]}
    />
  );
}

function Now({ emails, groups }: { emails: Emails; groups: MessagesInsights["groups"] }) {
  return (
    <>
      {groups && (
        <Section
          title="Write to a group"
          note="Start from the people you most often need to reach."
        >
          <Rows>
            {[
              {
                name: "Joined in the last 30 days",
                note: "A welcome from the core team",
                count: groups.new,
                status: "new",
              },
              {
                name: "Didn't finish setting up",
                note: "They confirmed their email, then stopped",
                count: groups.notSetUp,
                status: "not_set_up",
              },
              {
                name: "Gone quiet",
                note: "No sign-in for 15 days or more",
                count: groups.dormant,
                status: "dormant",
              },
            ].map((group) => (
              <Row
                key={group.status}
                className="grid-cols-[1fr_auto] sm:grid-cols-[1fr_110px_110px]"
              >
                <Two title={group.name} note={group.note} />
                <span className="font-mono text-[15px] text-zinc-950">
                  {plural(group.count, "person", "people")}
                </span>
                <span className="sm:text-right">
                  {group.count > 0 && (
                    <TextLink href={`/admin/members?status=${group.status}`}>
                      Write to them
                    </TextLink>
                  )}
                </span>
              </Row>
            ))}
          </Rows>
        </Section>
      )}

      <Section title="Emails sent each month">
        <Columns
          caption="The last six months."
          one="email"
          many="emails"
          data={emails.byMonth.map((month) => ({
            label: formatMonth(month.month),
            value: month.emails,
            detail: `${formatMonthLong(month.month)}: ${plural(month.emails, "email")} to ${plural(month.recipients, "person", "people")}`,
          }))}
        />
        <Facts
          items={[
            { label: "emails in 30 days", value: emails.sent.current, change: emails.sent },
            { label: "emails per member in 30 days", value: emails.perMember ?? "None yet" },
          ]}
        />
      </Section>
    </>
  );
}

function Sent({ emails }: { emails: Emails }) {
  return (
    <Section
      title="Sent recently"
      note="The bar shows how much of the community each email went to."
      action={{ label: "All emails", href: "/admin/emails" }}
    >
      {emails.latest.length === 0 ? (
        <Nothing>No emails have been sent from the portal yet.</Nothing>
      ) : (
        <Rows>
          {emails.latest.map((email) => (
            <Row key={email.id} className="sm:grid-cols-[1.3fr_1fr_130px]">
              <Two
                title={email.subject}
                note={email.sentBy ? `By ${email.sentBy.fullName}` : "By a former member"}
              />
              <SquareBar
                share={email.recipients / Math.max(1, emails.members)}
                detail={`${email.recipients} of ${plural(emails.members, "member")}`}
              />
              <div className="sm:text-right">
                <p className="font-mono text-[15px] text-zinc-950">
                  {plural(email.recipients, "person", "people")}
                </p>
                <Soft>{ago(email.sentAt)}</Soft>
              </div>
            </Row>
          ))}
        </Rows>
      )}
    </Section>
  );
}

function Reach({ emails }: { emails: Emails }) {
  return (
    <>
      <Section title="Who got an email from us" note="In the last 90 days.">
        <Ring
          headline={percent(emails.reachedRate)}
          note="of members"
          slices={[
            {
              label: "Got at least one email",
              value: emails.reached,
              look: "stroke-black bg-black",
            },
            {
              label: "Heard nothing from us",
              value: Math.max(0, emails.members - emails.reached),
              look: "stroke-zinc-300 bg-zinc-300",
            },
          ]}
        />
      </Section>
      <Section title="People emailed each month" note="Someone who got two emails counts twice.">
        <LineChart
          caption="People emailed, month by month"
          data={emails.byMonth.map((month) => ({
            label: formatMonth(month.month),
            value: month.recipients,
            detail: `${formatMonthLong(month.month)}: ${plural(month.emails, "email")} to ${plural(month.recipients, "person", "people")}`,
          }))}
        />
      </Section>
    </>
  );
}
