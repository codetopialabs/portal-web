"use client";

import type { MessagesInsights } from "@/types/insights.types";
import { ago, formatMonth, formatMonthLong, percent, plural } from "./format";
import { Facts, Nothing, Row, Rows, Section, Soft, TextLink, Two } from "./parts";
import { Columns, SquareBar } from "./squares";

export function MessagesOverview({ data: { emails, groups } }: { data: MessagesInsights }) {
  if (!emails) return <Nothing>There are no numbers for your part of this app yet.</Nothing>;

  return (
    <>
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
        <Facts
          items={[
            { label: "emails in 30 days", value: emails.sent.current, change: emails.sent },
            { label: "of members reached in 90 days", value: percent(emails.reachedRate) },
            { label: "emails per member in 30 days", value: emails.perMember ?? "None yet" },
          ]}
        />
      </Section>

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

      <Section title="People emailed each month">
        <Columns
          caption="Someone who got two emails counts twice."
          one="person"
          many="people"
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
