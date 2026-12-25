import {
  Award,
  ClipboardCheck,
  Globe,
  Home,
  LayoutGrid,
  NotebookPen,
  ScrollText,
  Users,
  UsersRound,
} from "lucide-react";
import type { NavGroup, NavItem } from "@/types/navigation";

function link(icon: NavItem["icon"], label: string, href: string): NavItem {
  return { icon, label, href, activePrefix: href };
}

export interface MemberMenuOptions {
  /** TEAMS_V2_ENABLED, from useFeature("teamsV2"). */
  teamsV2: boolean;
  /** The user leads or deputises at least one community team. */
  isTeamLead: boolean;
  /** The user can open at least one app. */
  hasApps: boolean;
}

/** The menu every member sees. Admin work lives in the apps, in data/apps.ts. */
export function getMemberMenu({ teamsV2, isTeamLead, hasApps }: MemberMenuOptions): NavGroup[] {
  const groups: NavGroup[] = [
    {
      label: "Discover",
      items: [link(Home, "Home", "/"), link(Globe, "Community", "/community")],
    },
    {
      label: "My Space",
      items: [
        // Teams v2: the five community teams are "Teams", so the older
        // squad-style ones are left out. Their pages still open by address.
        ...(teamsV2 ? [] : [link(Users, "Teams", "/teams")]),
        ...(teamsV2 && isTeamLead ? [link(UsersRound, "My Team", "/my-team")] : []),
      ],
    },
    {
      label: "My Growth",
      items: [
        link(NotebookPen, "Reflections", "/reflections"),
        ...(teamsV2 ? [link(ClipboardCheck, "Contributions", "/contributions")] : []),
        link(Award, "Badges", "/badges"),
        link(ScrollText, "Certificates", "/certificates"),
      ],
    },
    { label: "Manage", items: hasApps ? [link(LayoutGrid, "Apps", "/apps")] : [] },
  ];
  return groups.filter((group) => group.items.length > 0);
}
