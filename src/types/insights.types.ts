/** The numbers on each app's first page. A section is null when the member
 * may not open it. */

export interface Person {
  username: string;
  fullName: string;
}

/** The last 30 days, next to the 30 days before. */
export interface Change {
  current: number;
  previous: number;
}

export interface MonthCount {
  month: string;
  count: number;
}

export interface WeekCount {
  weekStart: string;
  count: number;
}

export interface Bucket {
  value: string | null;
  label?: string;
  count: number;
}

export interface MembersInsights {
  people: {
    total: number;
    setUp: number;
    setUpRate: number | null;
    unconfirmed: number;
    notSetUp: number;
    dormant: number;
    suspended: number;
    discordConnected: number;
    new: Change;
    joinedByWeek: WeekCount[];
    visits: { since: string | null; last7Days: number; last30Days: number; weekly: WeekCount[] };
    firstSteps: { joined: number; confirmed: number; setUp: number; tookPart: number };
    stillAround: { month: string; joined: number; seen: number; rate: number | null }[];
    flags: { open: number; updated: number; oldestUpdated: string | null };
    bySource: Bucket[];
    byDiscipline: Bucket[];
    byExperience: Bucket[];
    latest: (Person & { joinedAt: string; isOnboarded: boolean })[];
  } | null;
  roles: { name: string; displayName: string; memberCount: number }[] | null;
}

export interface TeamRow {
  slug: string;
  name: string;
  lead: Person | null;
  activeMembers: number;
  minActiveMembers: number;
  approved: number;
  waiting: number;
  health: "OK" | "NO_LEAD" | "UNDERSTAFFED";
}

export interface TeamsInsights {
  communityTeams: {
    teams: TeamRow[];
    waiting: number;
    waitingOverWeek: number;
    oldestWaiting: string | null;
    approved: Change;
    approvedByMonth: MonthCount[];
    submittedByMonth: MonthCount[];
    usualReviewDays: number | null;
    contributors: number;
    withoutTeam: number;
    topContributors: (Person & { approved: number })[];
  } | null;
  repos: { tracked: number } | null;
}

export interface ReflectionMonth {
  period: string;
  dueOn: string;
  isOpen: boolean;
  eligible: number;
  sent: number;
  approved: number;
  waiting: number;
  changes: number;
  rate: number | null;
}

export interface GrowthInsights {
  reflections: {
    waiting: number;
    oldestWaiting: string | null;
    latest: ReflectionMonth | null;
    byMonth: ReflectionMonth[];
    usualReviewDays: number | null;
  } | null;
  career: { waiting: number; oldestWaiting: string | null; approved: Change } | null;
  badges: {
    active: number;
    awarded: Change;
    awardedByMonth: MonthCount[];
    holders: number;
    holderRate: number | null;
    notYetRecognised: (Person & { approved: number })[];
    latest: (Person & { badge: string; awardedAt: string })[];
  } | null;
  certificates: { pending: number; published: number; revoked: number } | null;
  recognitions: { drafts: number; published: number } | null;
}

export interface MessagesInsights {
  emails: {
    members: number;
    sent: Change;
    perMember: number | null;
    reached: number;
    reachedRate: number | null;
    byMonth: { month: string; emails: number; recipients: number }[];
    latest: {
      id: string;
      subject: string;
      sentBy: Person | null;
      sentAt: string;
      recipients: number;
    }[];
  } | null;
  groups: { new: number; notSetUp: number; unverified: number; dormant: number } | null;
}

export type ApiKeyState = "expired" | "expires_soon" | "unused" | "never_used" | "new" | "ok";

export interface DeveloperInsights {
  apiKeys: {
    keys: {
      id: string;
      name: string;
      prefix: string;
      state: ApiKeyState;
      canDoEverything: boolean;
      permissionCount: number;
      createdBy: Person | null;
      lastUsedAt: string | null;
      expiresAt: string | null;
    }[];
    active: number;
    usedLast7Days: number;
    revoked: number;
  } | null;
  oauthApps:
    | {
        id: number;
        name: string;
        createdAt: string;
        peopleLast30Days: number;
        lastUsedAt: string | null;
      }[]
    | null;
}

export interface InsightsByApp {
  members: MembersInsights;
  teams: TeamsInsights;
  growth: GrowthInsights;
  messages: MessagesInsights;
  developer: DeveloperInsights;
}

export interface HistorySeries {
  key: string;
  name: string;
  /** sum: adds up over months. people: different people in each month, so months
   * can't be added together. level: how many there were when the month ended. */
  kind: "sum" | "people" | "level";
  /** Series that split up one number, such as one per team. */
  group: string | null;
  /** One per month. null: we weren't counting this yet. */
  values: (number | null)[];
  /** The total of the same number of months before, for sums. null when there
   * is nothing to compare with. */
  previous: number | null;
}

export interface AppHistory {
  firstMonth: string;
  months: string[];
  series: HistorySeries[];
}
