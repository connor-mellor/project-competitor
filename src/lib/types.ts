// Row types — mirror docs/data-model.md one-to-one (snake_case field names).

export const ACTIVITY_TYPES = [
  'gym',
  'run',
  'walk',
  'cycle',
  'swim',
  'sport',
  'class',
  'yoga',
  'other',
] as const;

export type ActivityType = (typeof ACTIVITY_TYPES)[number];

/** Local calendar date, `YYYY-MM-DD`. */
export type DateString = string;
/** ISO 8601 UTC timestamp. */
export type Timestamp = string;

export interface User {
  id: string;
  email: string;
  name: string;
  icon: string;
  created_at: Timestamp;
}

export interface Board {
  id: string;
  name: string;
  icon: string;
  owner_id: string;
  invite_code: string;
  starts_at: DateString;
  ends_at: DateString | null;
  created_at: Timestamp;
}

export type BoardRole = 'owner' | 'member';

export interface BoardMember {
  board_id: string;
  user_id: string;
  role: BoardRole;
  joined_at: Timestamp;
}

export interface Log {
  id: string;
  user_id: string;
  date: DateString;
  activity: ActivityType;
  duration_min: number | null;
  note: string | null;
  created_at: Timestamp;
  updated_at: Timestamp;
}

/** A board as listed for the current user. */
export interface BoardSummary extends Board {
  role: BoardRole;
  member_count: number;
}

/** A board member joined with their profile. */
export interface BoardMemberWithUser extends BoardMember {
  user: User;
}
