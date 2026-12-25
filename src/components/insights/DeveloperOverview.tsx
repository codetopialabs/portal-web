"use client";

import type { ApiKeyState, DeveloperInsights } from "@/types/insights.types";
import { ago, formatDay, plural } from "./format";
import { type Fact, Facts, Flag, NeedsYou, Nothing, Row, Rows, Section, Soft, Two } from "./parts";

const PROBLEMS: Partial<Record<ApiKeyState, string>> = {
  expired: "Expired",
  expires_soon: "Expires soon",
  unused: "Revoke if not needed",
  never_used: "Never used",
};

export function DeveloperOverview({ data: { apiKeys, oauthApps } }: { data: DeveloperInsights }) {
  const keys = apiKeys?.keys ?? [];
  const count = (...states: ApiKeyState[]) =>
    keys.filter((key) => states.includes(key.state)).length;
  const keysPage = { label: "Open API keys", href: "/admin/api-keys" };
  const people = oauthApps?.reduce((sum, app) => sum + app.peopleLast30Days, 0) ?? 0;

  const facts: Fact[] = [
    ...(apiKeys
      ? [
          {
            label: "API keys that work",
            value: apiKeys.active,
          },
          { label: "used in the last 7 days", value: apiKeys.usedLast7Days },
        ]
      : []),
    ...(oauthApps
      ? [
          { label: "sites using our sign-in", value: oauthApps.length },
          { label: "people signed in to them in 30 days", value: people },
        ]
      : []),
  ];

  return (
    <>
      {apiKeys && (
        <NeedsYou
          items={[
            {
              count: count("expired"),
              title: ["API key has expired", "API keys have expired"],
              note: "Whatever used it has stopped working. Replace it, or revoke it.",
              action: keysPage,
            },
            {
              count: count("expires_soon"),
              title: ["API key expires soon", "API keys expire soon"],
              note: "Within 14 days. Create a new one before it stops working.",
              action: keysPage,
            },
            {
              count: count("unused", "never_used"),
              title: ["API key isn't being used", "API keys aren't being used"],
              note: "Revoke keys nobody needs. A forgotten key is a way in.",
              action: keysPage,
            },
            {
              count: keys.filter((key) => key.canDoEverything).length,
              title: ["API key can do everything", "API keys can do everything"],
              note: "Give each key only the access it needs.",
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
                <Row key={key.id} className="sm:grid-cols-[1.1fr_1fr_1fr_170px]">
                  <Two title={key.name} note={`${key.prefix}…`} />
                  <Soft>
                    {key.canDoEverything
                      ? "Can do everything"
                      : plural(key.permissionCount, "permission")}
                  </Soft>
                  <span className="font-mono text-[15px] text-zinc-950">
                    {key.lastUsedAt ? `Used ${ago(key.lastUsedAt).toLowerCase()}` : "Never used"}
                    {key.expiresAt && (
                      <Soft className="block">
                        {key.state === "expired" ? "Expired" : "Expires"} {formatDay(key.expiresAt)}
                      </Soft>
                    )}
                  </span>
                  <span className="sm:text-right">
                    {PROBLEMS[key.state] ? (
                      <Flag>{PROBLEMS[key.state]}</Flag>
                    ) : (
                      <Soft className="text-[13px]">Active</Soft>
                    )}
                  </span>
                </Row>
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
                <Row key={app.id} className="sm:grid-cols-[1.1fr_1fr_auto]">
                  <Two title={app.name} note={`Added ${formatDay(app.createdAt)}`} />
                  <Soft>{plural(app.peopleLast30Days, "person", "people")} in 30 days</Soft>
                  <Soft className="sm:text-right">
                    {app.lastUsedAt
                      ? `Last sign-in ${ago(app.lastUsedAt).toLowerCase()}`
                      : "No sign-ins yet"}
                  </Soft>
                </Row>
              ))}
            </Rows>
          )}
        </Section>
      )}
      <Facts items={facts} />
    </>
  );
}
