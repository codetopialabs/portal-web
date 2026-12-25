import {
  Award,
  BriefcaseBusiness,
  ClipboardCheck,
  Code2,
  GitFork,
  HeartPulse,
  HelpCircle,
  History,
  Key,
  Layers,
  LayoutDashboard,
  LayoutTemplate,
  Mail,
  ScrollText,
  ShieldCheck,
  Sprout,
  Trophy,
  Users,
  Users2,
  UsersRound,
} from "lucide-react";
import { getRoutePermission, resolvePermission } from "@/lib/permissions";
import type { InsightsByApp } from "@/types/insights.types";
import type { NavGroup, NavItem } from "@/types/navigation";

export type AppSlug = keyof InsightsByApp;

export interface PortalApp {
  slug: AppSlug;
  name: string;
  description: string;
  icon: NavItem["icon"];
  /** Says what the overview tells you. */
  overview: string;
  groups: NavGroup[];
}

type Section = NavItem & {
  /** Shown only with Teams v2 on (true) or off (false). Left out: always. */
  teamsV2?: boolean;
};

type AppDefinition = Omit<PortalApp, "groups"> & {
  groups: { label: string; items: Section[] }[];
};

function section(
  icon: NavItem["icon"],
  label: string,
  href: string,
  options: Pick<Section, "teamsV2"> = {}
): Section {
  return { icon, label, href, activePrefix: href, ...options };
}

/** Who can see a section is decided by its page, in ROUTE_PERMISSIONS. */
const APPS: AppDefinition[] = [
  {
    slug: "members",
    name: "Members",
    description: "Who is in the community, and what they are allowed to do.",
    icon: Users,
    overview: "Who joined, who has gone quiet, and which accounts need a look.",
    groups: [
      { label: "People", items: [section(Users, "All members", "/admin/members")] },
      { label: "Access", items: [section(ShieldCheck, "Roles", "/admin/roles")] },
    ],
  },
  {
    slug: "teams",
    name: "Teams",
    description: "The teams, how they are doing, and the projects we track.",
    icon: UsersRound,
    overview: "What each team did this month, and where work is stuck.",
    groups: [
      {
        label: "Teams",
        items: [
          section(Users2, "All teams", "/admin/teams", { teamsV2: false }),
          section(Layers, "Departments", "/admin/departments", { teamsV2: false }),
          section(Layers, "All teams", "/admin/departments", { teamsV2: true }),
          section(HeartPulse, "Team health", "/admin/team-health", { teamsV2: true }),
        ],
      },
      { label: "Work", items: [section(GitFork, "GitHub repos", "/admin/github-repos")] },
    ],
  },
  {
    slug: "growth",
    name: "Growth",
    description: "Reflections, progress, and recognition for good work.",
    icon: Sprout,
    overview: "How this month's reflections are going, and who deserves recognition.",
    groups: [
      {
        label: "Development",
        items: [
          section(ClipboardCheck, "Reflections", "/admin/reflections"),
          section(HelpCircle, "Questions", "/admin/reflections/questions"),
          section(BriefcaseBusiness, "Career progressions", "/admin/career-progressions"),
        ],
      },
      {
        label: "Recognition",
        items: [
          section(Award, "Badges", "/admin/badges"),
          section(Trophy, "Wall of Impact", "/admin/recognitions"),
        ],
      },
      {
        label: "Certificates",
        items: [
          section(ScrollText, "Certificates", "/admin/certificates"),
          section(LayoutTemplate, "Certificate templates", "/admin/certificate-templates"),
        ],
      },
    ],
  },
  {
    slug: "messages",
    name: "Messages",
    description: "Emails to members.",
    icon: Mail,
    overview: "What we sent, who to, and when.",
    groups: [{ label: "Members", items: [section(Mail, "Emails", "/admin/emails")] }],
  },
  {
    slug: "developer",
    name: "Developer",
    description: "How other systems connect to the portal.",
    icon: Code2,
    overview: "Every system that can reach the portal, and whether it still should.",
    groups: [
      {
        label: "Access",
        items: [
          section(Key, "API keys", "/admin/api-keys"),
          section(Code2, "OAuth apps", "/admin/oauth-apps"),
        ],
      },
    ],
  },
];

function canOpen(href: string, permissions: string[]): boolean {
  const permission = getRoutePermission(href);
  // A section without a rule stays hidden, so a forgotten one never shows by mistake.
  return permission !== null && resolvePermission(permission, permissions);
}

export const appHome = (app: Pick<PortalApp, "slug">) => `/apps/${app.slug}`;

/** The apps a member can use, with only the sections they can open. Everyone who
 * can open a section also gets the overview, which shows only those sections. */
export function getApps(permissions: string[], teamsV2: boolean): PortalApp[] {
  return APPS.map((app) => ({
    ...app,
    groups: app.groups
      .map((group) => ({
        ...group,
        items: group.items.filter(
          (item) =>
            (item.teamsV2 === undefined || item.teamsV2 === teamsV2) &&
            canOpen(item.href, permissions)
        ),
      }))
      .filter((group) => group.items.length > 0),
  }))
    .filter((app) => app.groups.length > 0)
    .map((app) => ({
      ...app,
      groups: [
        {
          label: "Start",
          items: [
            section(LayoutDashboard, "Overview", appHome(app)),
            section(History, "History", `${appHome(app)}/history`),
          ],
        },
        ...app.groups,
      ],
    }));
}

/** The menu link for the current page. The longest match wins, so
 * /admin/reflections/questions does not also mark Reflections. */
export function findActiveHref(pathname: string, groups: NavGroup[]): string | null {
  let best: NavItem | null = null;
  for (const { items } of groups) {
    for (const item of items) {
      const matches =
        pathname === item.activePrefix ||
        // Home would match every page.
        (item.activePrefix !== "/" && pathname.startsWith(`${item.activePrefix}/`));
      if (matches && item.activePrefix.length > (best?.activePrefix.length ?? -1)) best = item;
    }
  }
  return best?.href ?? null;
}

export function findCurrentApp(pathname: string, apps: PortalApp[]): PortalApp | null {
  return apps.find((app) => findActiveHref(pathname, app.groups) !== null) ?? null;
}
