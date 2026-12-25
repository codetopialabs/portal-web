"use client";

import type { ApiKeyState, DeveloperInsights } from "@/types/insights.types";
import { ago, formatDay, plural } from "./format";
import { NeedsYou, Nothing, Rows, Section, type Stat, Stats, Tag } from "./parts";

const STATES: Record<ApiKeyState, { label: string; tone: "good" | "careful" | "bad" | "info" }> = {
  expired: { label: "Expired", tone: "bad" },
  expires_soon: { label: "Expires soon", tone: "careful" },
  unused: { label: "Not used lately", tone: "careful" },
  never_used: { label: "Never used", tone: "careful" },
  new: { label: "New", tone: "info" },
  ok: { label: "In use", tone: "good" },
};

export function DeveloperOverview({ data: { apiKeys, oauthApps } }: { data: DeveloperInsights }) {
  const keys = apiKeys?.keys ?? [];
  const count = (...states: ApiKeyState[]) =>
    keys.filter((key) => states.includes(key.state)).length;
  const keysPage = { label: "Open API keys", href: "/admin/api-keys" };
  const people = oauthApps?.reduce((sum, app) => sum + app.peopleLast30Days, 0) ?? 0;

  const stats: Stat[] = [
    ...(apiKeys
      ? [
          {
            label: "API keys that work",
            value: apiKeys.active,
            note: `${apiKeys.revoked} revoked`,
          },
          { label: "Used in the last 7 days", value: apiKeys.usedLast7Days, note: "API keys" },
        ]
      : []),
    ...(oauthApps
      ? [
          { label: "Sites using our sign-in", value: oauthApps.length },
          { label: "Sign-ins to those sites", value: people, note: "People, in the last 30 days" },
        ]
      : []),
  ];

  return (
    <>
      <Stats items={stats} />

      {apiKeys && (
        <NeedsYou
          items={[
            {
              count: count("expired"),
              title: ["API key has expired", "API keys have expired"],
              note: "Whatever used it has stopped working. Replace it, or revoke it.",
              tone: "urgent",
              action: keysPage,
            },
            {
              count: count("expires_soon"),
              title: ["API key expires soon", "API keys expire soon"],
              note: "Within 14 days. Create a new one before it stops working.",
              tone: "soon",
              action: keysPage,
            },
            {
              count: count("unused", "never_used"),
              title: ["API key isn't being used", "API keys aren't being used"],
              note: "Revoke keys nobody needs. A forgotten key is a way in.",
              tone: "soon",
              action: keysPage,
            },
            {
              count: keys.filter((key) => key.canDoEverything).length,
              title: ["API key can do everything", "API keys can do everything"],
              note: "Give each key only the access it needs.",
              tone: "urgent",
              action: keysPage,
            },
          ]}
        />
      )}

      {apiKeys && (
        <Section title="API keys" note="The ones that need a look come first." action={keysPage}>
          {keys.length === 0 ? (
            <Nothing>No API keys yet.</Nothing>
          ) : (
            <Rows>
              {keys.map((key) => (
                <li
                  key={key.id}
                  className="grid items-center gap-x-6 gap-y-1.5 px-5 py-4 sm:grid-cols-[1.3fr_1fr_1fr_9rem]"
                >
                  <div>
                    <p className="font-mono text-sm font-semibold text-zinc-950">{key.name}</p>
                    <p className="font-mono text-xs text-zinc-500">{key.prefix}…</p>
                  </div>
                  <p className="font-mono text-sm text-zinc-700">
                    {key.canDoEverything
                      ? "Can do everything"
                      : plural(key.permissionCount, "permission")}
                  </p>
                  <p className="font-mono text-sm text-zinc-500">
                    {key.lastUsedAt ? `Used ${ago(key.lastUsedAt).toLowerCase()}` : "Never used"}
                    {key.expiresAt && (
                      <span className="block">
                        {key.state === "expired" ? "Expired" : "Expires"} {formatDay(key.expiresAt)}
                      </span>
                    )}
                  </p>
                  <span className="sm:justify-self-end">
                    <Tag tone={STATES[key.state].tone}>{STATES[key.state].label}</Tag>
                  </span>
                </li>
              ))}
            </Rows>
          )}
        </Section>
      )}

      {oauthApps && (
        <Section
          title="Sites using our sign-in"
          action={{ label: "Open OAuth apps", href: "/admin/oauth-apps" }}
        >
          {oauthApps.length === 0 ? (
            <Nothing>No other site uses Codetopia sign-in yet.</Nothing>
          ) : (
            <Rows>
              {oauthApps.map((app) => (
                <li
                  key={app.id}
                  className="grid items-center gap-x-6 gap-y-1 px-5 py-4 sm:grid-cols-[1.3fr_1fr_1fr]"
                >
                  <p className="font-mono text-sm font-semibold text-zinc-950">{app.name}</p>
                  <p className="font-mono text-sm text-zinc-700">
                    {plural(app.peopleLast30Days, "person", "people")} in 30 days
                  </p>
                  <p className="font-mono text-sm text-zinc-500 sm:text-right">
                    {app.lastUsedAt
                      ? `Last sign-in ${ago(app.lastUsedAt).toLowerCase()}`
                      : "No sign-ins yet"}
                  </p>
                </li>
              ))}
            </Rows>
          )}
        </Section>
      )}
    </>
  );
}
