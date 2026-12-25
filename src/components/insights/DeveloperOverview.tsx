"use client";

import type { ApiKeyState, DeveloperInsights } from "@/types/insights.types";
import { Ring, TimeAgo, TimeAgoScale } from "./charts";
import { ago, daysSince, formatDay, plural } from "./format";
import { Facts, Flag, NeedsYou, Nothing, Row, Rows, Section, Soft, Two } from "./parts";
import { SquareRow, squareNote, squareSize } from "./squares";
import { type Tab, Tabs } from "./Tabs";

type ApiKeys = NonNullable<DeveloperInsights["apiKeys"]>;
type Sites = NonNullable<DeveloperInsights["oauthApps"]>;

const PROBLEMS: Partial<Record<ApiKeyState, string>> = {
  expired: "Expired",
  expires_soon: "Expires soon",
  unused: "Revoke if not needed",
  never_used: "Never used",
};

const keysPage = { label: "Open API keys", href: "/admin/api-keys" };

export function DeveloperOverview({ data: { apiKeys, oauthApps } }: { data: DeveloperInsights }) {
  const tabs: Tab[] = [];
  if (apiKeys) {
    tabs.push(
      { key: "now", label: "Now", content: <Now apiKeys={apiKeys} /> },
      { key: "keys", label: "API keys", content: <Keys keys={apiKeys.keys} /> }
    );
  }
  if (oauthApps) {
    tabs.push({ key: "sites", label: "Sites", content: <SitesUsingUs sites={oauthApps} /> });
  }
  if (tabs.length === 0) {
    return <Nothing>There are no numbers for your part of this app yet.</Nothing>;
  }
  return <Tabs label="Parts of this overview" tabs={tabs} />;
}

function Now({ apiKeys }: { apiKeys: ApiKeys }) {
  const { keys } = apiKeys;
  const count = (...states: ApiKeyState[]) =>
    keys.filter((key) => states.includes(key.state)).length;
  const fine = count("ok", "new");
  return (
    <>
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
      <Section title="Are our keys in order?">
        {keys.length === 0 ? (
          <Nothing>No API keys yet.</Nothing>
        ) : (
          <Ring
            headline={`${fine} of ${keys.length}`}
            note="in order"
            slices={[
              { label: "In use, nothing to do", value: fine, look: "stroke-black bg-black" },
              {
                label: "Not used, or expires soon",
                value: count("unused", "never_used", "expires_soon"),
                look: "stroke-zinc-500 bg-zinc-500",
              },
              {
                label: "Expired",
                value: count("expired"),
                look: "stroke-zinc-300 bg-zinc-300",
              },
            ]}
          />
        )}
        <Facts
          items={[
            { label: "used in the last 7 days", value: apiKeys.usedLast7Days },
            { label: "revoked so far", value: apiKeys.revoked },
          ]}
        />
      </Section>
    </>
  );
}

// ─── API keys ────────────────────────────────────────────────────────────────

const KEY_ROW = "sm:grid-cols-[1.1fr_1.4fr_170px]";

function Keys({ keys }: { keys: ApiKeys["keys"] }) {
  return (
    <Section
      title="When each key was last used"
      note="The further right the mark, the longer nobody has used it. The ones that need a look come first."
      action={keysPage}
    >
      {keys.length === 0 ? (
        <Nothing>No API keys yet.</Nothing>
      ) : (
        <Rows>
          <Row className={`hidden py-2 sm:grid ${KEY_ROW}`}>
            <span />
            <TimeAgoScale />
          </Row>
          {keys.map((key) => (
            <Row key={key.id} className={KEY_ROW}>
              <Two
                title={key.name}
                note={
                  key.canDoEverything
                    ? "Can do everything"
                    : plural(key.permissionCount, "permission")
                }
              />
              {key.lastUsedAt ? (
                <div>
                  <TimeAgo
                    days={daysSince(key.lastUsedAt)}
                    detail={`${key.name}: used ${ago(key.lastUsedAt).toLowerCase()}`}
                  />
                  <Soft className="sm:hidden">Used {ago(key.lastUsedAt).toLowerCase()}</Soft>
                </div>
              ) : (
                <Soft>Not used so far</Soft>
              )}
              <span className="sm:text-right">
                {PROBLEMS[key.state] ? (
                  <Flag>{PROBLEMS[key.state]}</Flag>
                ) : (
                  <Soft className="text-[13px]">{key.state === "new" ? "New" : "Active"}</Soft>
                )}
                {key.expiresAt && (
                  <Soft className="block text-[13px]">
                    {key.state === "expired" ? "On" : "Until"} {formatDay(key.expiresAt)}
                  </Soft>
                )}
              </span>
            </Row>
          ))}
        </Rows>
      )}
    </Section>
  );
}

// ─── Sites ───────────────────────────────────────────────────────────────────

function SitesUsingUs({ sites }: { sites: Sites }) {
  const size = squareSize(Math.max(1, ...sites.map((site) => site.peopleLast30Days)), 60);
  return (
    <Section
      title="Sites using our sign-in"
      note={`People who signed in to each one in the last 30 days. ${squareNote(size, "person", "people")}`}
      action={{ label: "Open OAuth apps", href: "/admin/oauth-apps" }}
    >
      {sites.length === 0 ? (
        <Nothing>No other site uses Codetopia sign-in yet.</Nothing>
      ) : (
        <Rows>
          {sites.map((site) => {
            const people = plural(site.peopleLast30Days, "person", "people");
            return (
              <Row key={site.id} className="sm:grid-cols-[1.1fr_1.4fr_170px]">
                <Two title={site.name} note={`Added ${formatDay(site.createdAt)}`} />
                <SquareRow
                  filled={site.peopleLast30Days}
                  empty={0}
                  size={size}
                  none="Nobody in 30 days"
                  detail={`${site.name}: ${people} in 30 days`}
                />
                <div className="sm:text-right">
                  <p className="font-mono text-[15px] text-zinc-950">{people}</p>
                  <Soft className="text-[13px]">
                    {site.lastUsedAt
                      ? `Last one ${ago(site.lastUsedAt).toLowerCase()}`
                      : "No sign-ins yet"}
                  </Soft>
                </div>
              </Row>
            );
          })}
        </Rows>
      )}
    </Section>
  );
}
