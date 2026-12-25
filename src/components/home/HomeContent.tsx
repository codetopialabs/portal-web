"use client";

import type { DriveStep } from "driver.js";
import { Skeleton } from "@/components/ui/skeleton";
import { useMyBadges } from "@/hooks/useBadges";
import { useFeature } from "@/hooks/useFeatures";
import { useHome } from "@/hooks/useHome";
import { useNotifications } from "@/hooks/useNotifications";
import { useContributions } from "@/hooks/useTeams";
import { useWalkthrough } from "@/hooks/useWalkthrough";
import { useUserStore } from "@/store/user.store";
import type { UserProfile } from "@/types/user";
import { buildStrengthItems, calcStrength } from "@/utils/dashboard";
import { ActivityCard } from "./ActivityCard";
import { CardRow } from "./Card";
import { CommunityNews } from "./CommunityNews";
import { CompleteProfile } from "./CompleteProfile";
import { ForYou } from "./ForYou";
import { AttendanceCard, BadgesCard, ContributionsCard } from "./MonthCards";
import { ProfileCard } from "./ProfileCard";
import { StreakCard } from "./StreakCard";

const TOUR: DriveStep[] = [
  {
    element: "#home-profile",
    popover: {
      title: "Welcome to the portal",
      description: "This is you, as other members see you. Edit your profile any time.",
    },
  },
  {
    element: "#home-streak",
    popover: {
      title: "Your streak",
      description:
        "Open the portal every day to keep it going. You can turn this off under Settings, Privacy.",
    },
  },
  {
    element: "#home-activity",
    popover: {
      title: "Your activity",
      description: "One square per day. The darker it is, the more of your work was approved.",
    },
  },
  {
    element: "#home-community",
    popover: { title: "In the community", description: "What other members have been up to." },
  },
];

export function HomeContent() {
  const profile = useUserStore((s) => s.profile);
  return profile && <Home profile={profile} />;
}

/** A card with nothing to show is left out, and its neighbours fill the row. */
function Home({ profile }: { profile: UserProfile }) {
  const home = useHome();
  const badges = useMyBadges();
  const contributions = useContributions(profile.username);
  const attention = useNotifications();
  const teamsV2 = useFeature("teamsV2");

  const isLoading = home.isLoading || badges.isLoading || contributions.isLoading;
  useWalkthrough({
    tourId: "home_tour_v1",
    // Only the parts that are on the page.
    steps: TOUR.filter(({ element }) => {
      if (element === "#home-streak") return Boolean(home.data?.streak);
      if (element === "#home-activity") return Boolean(contributions.data);
      if (element === "#home-community") return Boolean(home.data?.news.length);
      return true;
    }),
    enabled: !isLoading,
  });

  const strength = buildStrengthItems(profile);
  const missing = strength.filter((item) => !item.fulfilled);
  const streak = home.data?.streak;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-4 pb-16">
      <ProfileCard profile={profile} />
      {isLoading ? (
        <div className="grid gap-4 lg:grid-cols-3" aria-busy="true">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full lg:col-span-2" />
          <Skeleton className="h-72 w-full" />
          <Skeleton className="h-72 w-full" />
          <Skeleton className="h-72 w-full" />
        </div>
      ) : (
        <>
          <CardRow>
            {streak && <StreakCard streak={streak} />}
            {attention.length > 0 && <ForYou items={attention} />}
          </CardRow>
          <CardRow>
            {streak && <AttendanceCard streak={streak} />}
            {contributions.data && (
              <ContributionsCard
                days={contributions.data}
                href={teamsV2 ? "/contributions" : undefined}
              />
            )}
            {badges.data && <BadgesCard awards={badges.data} />}
          </CardRow>
          <CardRow>
            {contributions.data && (
              <ActivityCard days={contributions.data} username={profile.username} />
            )}
            {missing.length > 0 && (
              <CompleteProfile missing={missing} percent={calcStrength(strength)} />
            )}
          </CardRow>
          <CardRow>
            {home.data && home.data.news.length > 0 && <CommunityNews news={home.data.news} />}
          </CardRow>
        </>
      )}
    </div>
  );
}
