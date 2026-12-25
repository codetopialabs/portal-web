import {
  Activity,
  BookOpen,
  Briefcase,
  ImageIcon,
  Link2,
  MapPin,
  Pencil,
  ShieldCheck,
  Tag,
  Target,
  UserRoundCheck,
  Users,
} from "lucide-react";
import type { DashboardAction, StrengthItem } from "@/types/dashboard";

export const DASHBOARD_ITEM_ICONS: Record<StrengthItem["key"], React.ElementType> = {
  avatar: UserRoundCheck,
  bio: BookOpen,
  currentRole: Briefcase,
  skills: Tag,
  location: MapPin,
  cover: ImageIcon,
  social: Link2,
  goal: Target,
};

export const DASHBOARD_NEXT_ACTIONS: DashboardAction[] = [
  {
    title: "Tune your public profile",
    description: "Keep your profile sharp for mentors and collaborators.",
    href: "/settings/profile",
    icon: Pencil,
  },
  {
    id: "action-security",
    title: "Review account security",
    description: "Check active sessions and recent account access.",
    href: "/settings/security",
    icon: ShieldCheck,
  },
  {
    title: "Browse the community",
    description: "Find members by role, skills, and profile context.",
    href: "/community",
    icon: Users,
  },
  {
    title: "Open activity log",
    description: "Audit recent changes, sign-ins, and session events.",
    href: "/activity",
    icon: Activity,
  },
];
