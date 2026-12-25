export interface Streak {
  current: number;
  longest: number;
  /** Days off saved up. Each covers one missed day. */
  freezes: number;
  /** Dates like "2026-12-25", in the member's own time zone. */
  today: string;
  /** Days of this month. */
  visited: string[];
  frozen: string[];
}

export interface NewsPerson {
  username: string;
  fullName: string;
  profilePictureUrl: string;
}

export interface NewsItem {
  kind: "joined" | "badge" | "contribution" | "recognition";
  /** The badge, team or award it is about. Empty for people who joined. */
  subject: string;
  at: string;
  /** At most three, newest first. */
  people: NewsPerson[];
  peopleCount: number;
  count: number;
}

export interface CommunityEvent {
  id: number;
  title: string;
  /** Such as "Workshop". */
  kind: string;
  description: string;
  startsAt: string;
  endsAt: string;
  isOnline: boolean;
  /** Empty when there is nothing to reserve. */
  reserveUrl: string;
  /** Only while it is on. */
  joinUrl: string;
}

export interface UpcomingEvents {
  events: CommunityEvent[];
  /** Where all events are, past ones too. */
  pageUrl: string;
}

export interface HomeData {
  /** null when the member turned off the record of their visits. */
  streak: Streak | null;
  news: NewsItem[];
}
