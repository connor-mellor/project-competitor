// Local stand-in for the Supabase backend while the DB is offline.
// Seeds from the JSON files in src/mocks and persists changes to localStorage,
// so adding/removing sessions or editing the season survives a reload.
// To reset the data, clear the `mockdb:*` keys in localStorage.

import membersSeed from '@/mocks/members.json';
import seasonsSeed from '@/mocks/seasons.json';
import sessionsSeed from '@/mocks/sessions.json';

export interface MemberRow {
  id: number;
  auth_id: string;
  email: string;
  name: string;
  icon: string | null;
  is_admin: boolean;
  days: number;
  last_logged: string | null;
  created_at: string;
  streak: number;
  pb_streak: number;
}

export interface SeasonRow {
  id: string;
  name: string;
  starts_at: string;
  ends_at: string;
}

export interface SessionRow {
  id: number;
  member_id: number;
  logged_at: string;
}

export interface MockUser {
  id: string;
  email: string;
}

export interface MockSession {
  user: MockUser;
}

const KEY_PREFIX = 'mockdb:';

function load<T>(table: string, seed: T): T {
  const raw = localStorage.getItem(KEY_PREFIX + table);
  if (raw) {
    try {
      return JSON.parse(raw) as T;
    } catch {
      // fall through to seed
    }
  }
  return structuredClone(seed);
}

function save<T>(table: string, data: T) {
  localStorage.setItem(KEY_PREFIX + table, JSON.stringify(data));
}

function inRange(iso: string, from?: string | null, to?: string | null) {
  if (from && iso < from) return false;
  if (to && iso > to) return false;
  return true;
}

// ---------- members ----------

export async function getMembers(): Promise<MemberRow[]> {
  return load<MemberRow[]>('members', membersSeed);
}

export async function getMemberByAuthId(authId: string): Promise<MemberRow | null> {
  const members = await getMembers();
  return members.find((m) => m.auth_id === authId) ?? null;
}

// ---------- seasons ----------

export async function getLatestSeason(): Promise<SeasonRow | null> {
  const seasons = load<SeasonRow[]>('seasons', seasonsSeed);
  return [...seasons].sort((a, b) => b.ends_at.localeCompare(a.ends_at))[0] ?? null;
}

export async function updateSeasonEnd(id: string, endsAt: string): Promise<SeasonRow> {
  const seasons = load<SeasonRow[]>('seasons', seasonsSeed);
  const season = seasons.find((s) => s.id === id);
  if (!season) throw new Error('Season not found');
  season.ends_at = endsAt;
  save('seasons', seasons);
  return season;
}

// ---------- sessions ----------

export async function getSessions(from?: string | null, to?: string | null): Promise<SessionRow[]> {
  const sessions = load<SessionRow[]>('sessions', sessionsSeed);
  return sessions.filter((s) => inRange(s.logged_at, from, to));
}

export async function addSession(memberId: number): Promise<SessionRow> {
  const sessions = load<SessionRow[]>('sessions', sessionsSeed);
  const row: SessionRow = {
    id: Math.max(0, ...sessions.map((s) => s.id)) + 1,
    member_id: memberId,
    logged_at: new Date().toISOString(),
  };
  sessions.push(row);
  save('sessions', sessions);
  return row;
}

/** Removes the member's most recent session logged today, if any. */
export async function removeTodaysSession(memberId: number): Promise<boolean> {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const sessions = load<SessionRow[]>('sessions', sessionsSeed);
  const latest = sessions
    .filter((s) => s.member_id === memberId && s.logged_at >= todayStart.toISOString())
    .sort((a, b) => b.logged_at.localeCompare(a.logged_at))[0];
  if (!latest) return false;
  save(
    'sessions',
    sessions.filter((s) => s.id !== latest.id)
  );
  return true;
}

// ---------- auth ----------

const AUTH_KEY = KEY_PREFIX + 'auth';
type AuthListener = (session: MockSession | null) => void;
const listeners = new Set<AuthListener>();

function setAuth(session: MockSession | null) {
  if (session) localStorage.setItem(AUTH_KEY, JSON.stringify(session));
  else localStorage.removeItem(AUTH_KEY);
  listeners.forEach((l) => l(session));
}

export const auth = {
  async getSession(): Promise<MockSession | null> {
    const raw = localStorage.getItem(AUTH_KEY);
    return raw ? (JSON.parse(raw) as MockSession) : null;
  },

  onAuthStateChange(listener: AuthListener) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  /** Any member email from members.json logs in with any non-empty password. */
  async signIn(email: string, password: string): Promise<MockSession> {
    const members = await getMembers();
    const member = members.find((m) => m.email.toLowerCase() === email.trim().toLowerCase());
    if (!member || !password) throw new Error('Invalid login credentials');
    const session: MockSession = { user: { id: member.auth_id, email: member.email } };
    setAuth(session);
    return session;
  },

  async signUp(): Promise<never> {
    throw new Error('Sign up is disabled while using mock data.');
  },

  async signOut() {
    setAuth(null);
  },
};
