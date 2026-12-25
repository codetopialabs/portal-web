"use client";

import type { MessagesInsights } from "@/types/insights.types";
import { ago, formatMonth, formatMonthLong, percent, plural } from "./format";
import { Columns, Nothing, Rows, Section, Stats, TextLink } from "./parts";

export function MessagesOverview({ data: { emails, groups } }: { data: MessagesInsights }) {
  if (!emails) return <Nothing>There are no numbers for your part of this app yet.</Nothing>;

  return (
    <>
      <Stats
        items={[
          {
            label: "Emails in the last 30 days",
            value: emails.sent.current,
            change: emails.sent,
            neutral: true,
          },
          {
            label: "Members we reached",
            value: percent(emails.reachedRate),
            note: `${emails.reached} of ${emails.members}, in the last 90 days`,
          },
          {
            label: "Emails per member",
            value: emails.perMember ?? "None yet",
            note: "On average, in the last 30 days",
          },
          {
            label: "Last email",
            value: emails.latest[0] ? ago(emails.latest[0].sentAt) : "None yet",
          },
        ]}
      />

      {groups && (
        <Section
          title="People worth writing to"
          note="Opens the members list with just these people, ready to email."
        >
          <Rows>
            {[
              {
                name: "New members",
                note: "Joined in the last 30 days. Welcome them.",
                count: groups.new,
                status: "new",
              },
              {
                name: "Didn't finish setting up",
                note: "Confirmed their email, then stopped.",
                count: groups.notSetUp,
                status: "not_set_up",
              },
              {
                name: "Gone quiet",
                note: "No sign-in for 15 days or more.",
                count: groups.dormant,
                status: "dormant",
              },
            ].map((group) => (
              <li
                key={group.status}
                className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-2 px-5 py-4 sm:grid-cols-[1fr_8rem_8rem]"
              >
                <div>
                  <p className="font-mono text-sm font-semibold text-zinc-950">{group.name}</p>
                  <p className="font-mono text-sm text-zinc-500">{group.note}</p>
                </div>
                <span className="font-sans text-xl font-bold text-zinc-950 sm:text-right">
                  {group.count}
                </span>
                <span className="sm:justify-self-end">
                  {group.count > 0 && (
                    <TextLink href={`/admin/members?status=${group.status}`}>Open list</TextLink>
                  )}
                </span>
              </li>
            ))}
          </Rows>
        </Section>
      )}

      <Section title="People emailed each month" note="Someone who got two emails counts twice.">
        <Columns
          caption="People emailed each month"
          data={emails.byMonth.map((month) => ({
            label: formatMonth(month.month),
            value: month.recipients,
            detail: `${formatMonthLong(month.month)}: ${plural(month.emails, "email")} to ${plural(month.recipients, "person", "people")}`,
          }))}
        />
      </Section>

      <Section title="Sent recently" action={{ label: "Open Emails", href: "/admin/emails" }}>
        {emails.latest.length === 0 ? (
          <Nothing>No emails have been sent from the portal yet.</Nothing>
        ) : (
          <Rows>
            {emails.latest.map((email) => (
              <li
                key={email.id}
                className="grid gap-x-6 gap-y-1 px-5 py-4 sm:grid-cols-[1fr_8rem_8rem] sm:items-center"
              >
                <div className="min-w-0">
                  <p className="truncate font-mono text-sm font-semibold text-zinc-950">
                    {email.subject}
                  </p>
                  <p className="font-mono text-sm text-zinc-500">
                    {email.sentBy ? `By ${email.sentBy.fullName}` : "By a former member"}
                  </p>
                </div>
                <span className="font-mono text-sm text-zinc-700 sm:text-right">
                  {plural(email.recipients, "person", "people")}
                </span>
                <span className="font-mono text-sm text-zinc-500 sm:text-right">
                  {ago(email.sentAt)}
                </span>
              </li>
            ))}
          </Rows>
        )}
      </Section>
    </>
  );
}
