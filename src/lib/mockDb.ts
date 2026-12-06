// Local stand-in for a backend (see docs/decisions/0001-mock-json-data-layer.md).
//
// - Seeds from src/mocks/*.json on first read, then persists to localStorage (`mockdb:*` keys).
//   Clear those keys (or call `resetMockDb()`) to start over.
// - Seed date fields may use relative tokens, `today`, `today-3`, `today+24`, so the demo data
//   never goes stale. They're resolved once, when the table is first seeded.
// - Every rule in docs/data-model.md is enforced here. Violations throw an Error with a
//   user-readable message. Functions act as the signed-in user, like a backend with RLS.

import usersSeed from '@/mocks/users.json';
import boardsSeed from '@/mocks/boards.json';
import boardMembersSeed from '@/mocks/board_members.json';
import logsSeed from '@/mocks/logs.json';
import { addDays, isValidDateString, parseDate, toDateString } from './dates';
import { isBoardEnded } from './stats';
import {
  ACTIVITY_TYPES,
  type ActivityType,
  type Board,
  type BoardMember,
  type BoardMemberWithUser,
  type BoardSummary,
  type DateString,
  type Log,
  type User,
} from './types';

// ---------- storage ----------

const KEY_PREFIX = 'mockdb:';

interface Tables {
  users: User[];
  boards: Board[];
  board_members: BoardMember[];
  logs: Log[];
}

const seeds: { [K in keyof Tables]: unknown[] } = {
  users: usersSeed,
  boards: boardsSeed,
  board_members: boardMembersSeed,
  logs: logsSeed,
};

const DATE_FIELDS = new Set(['date', 'starts_at', 'ends_at']);
const TIMESTAMP_FIELDS = new Set(['created_at', 'updated_at', 'joined_at']);
const TOKEN = /^today([+-]\d+)?$/;

/** Resolves `today±N` tokens in seed rows to real dates/timestamps. */
function resolveSeed<T>(rows: unknown[]): T[] {
  const today = toDateString();
  return rows.map((row) => {
    const out: Record<string, unknown> = { ...(row as Record<string, unknown>) };
    for (const [key, value] of Object.entries(out)) {
      if (typeof value !== 'string') continue;
      const match = TOKEN.exec(value);
      if (!match) continue;
      const date = addDays(today, Number(match[1] ?? 0));
      if (DATE_FIELDS.has(key)) out[key] = date;
      else if (TIMESTAMP_FIELDS.has(key)) {
        const d = parseDate(date);
        d.setHours(12);
        out[key] = d.toISOString();
      }
    }
    return out as T;
  });
}

function read<K extends keyof Tables>(table: K): Tables[K] {
  const raw = localStorage.getItem(KEY_PREFIX + table);
  if (raw) {
    try {
      return JSON.parse(raw) as Tables[K];
    } catch {
      // corrupted — fall through to re-seed
    }
  }
  const seeded = resolveSeed(seeds[table]) as Tables[K];
  write(table, seeded);
  return seeded;
}

function write<K extends keyof Tables>(table: K, rows: Tables[K]) {
  localStorage.setItem(KEY_PREFIX + table, JSON.stringify(rows));
}

/** Wipes all mock data and the session; next read re-seeds. */
export function resetMockDb() {
  for (const key of Object.keys(localStorage)) {
    if (key.startsWith(KEY_PREFIX)) localStorage.removeItem(key);
  }
}

function newId() {
  return crypto.randomUUID();
}

function now() {
  return new Date().toISOString();
}

function today() {
  return toDateString();
}

// ---------- auth ----------

export interface MockSession {
  user: { id: string; email: string };
}

const AUTH_KEY = KEY_PREFIX + 'auth';
type AuthListener = (session: MockSession | null) => void;
const listeners = new Set<AuthListener>();

function readSession(): MockSession | null {
  const raw = localStorage.getItem(AUTH_KEY);
  return raw ? (JSON.parse(raw) as MockSession) : null;
}

function setSession(session: MockSession | null) {
  if (session) localStorage.setItem(AUTH_KEY, JSON.stringify(session));
  else localStorage.removeItem(AUTH_KEY);
  listeners.forEach((l) => l(session));
}

function requireUserId(): string {
  const session = readSession();
  if (!session) throw new Error('You need to be signed in');
  return session.user.id;
}

function normaliseEmail(email: string) {
  return email.trim().toLowerCase();
}

function validateName(name: string, max: number, what: string) {
  const trimmed = name.trim();
  if (trimmed.length < 1 || trimmed.length > max) {
    throw new Error(`${what} must be 1–${max} characters`);
  }
  return trimmed;
}

export const auth = {
  async getSession(): Promise<MockSession | null> {
    return readSession();
  },

  onAuthStateChange(listener: AuthListener) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  /** Any seeded email logs in with any non-empty password. */
  async signIn(email: string, password: string): Promise<MockSession> {
    const user = read('users').find((u) => u.email === normaliseEmail(email));
    if (!user || !password) throw new Error('Invalid login credentials');
    const session = { user: { id: user.id, email: user.email } };
    setSession(session);
    return session;
  },

  /** Creates a local user and signs them in. Name defaults to the email's local part. */
  async signUp(email: string, password: string, name?: string): Promise<MockSession> {
    const normalised = normaliseEmail(email);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalised)) throw new Error('Enter a valid email');
    if (password.length < 6) throw new Error('Password must be at least 6 characters');
    const users = read('users');
    if (users.some((u) => u.email === normalised)) {
      throw new Error('An account with that email already exists');
    }
    const user: User = {
      id: newId(),
      email: normalised,
      name: validateName(name ?? normalised.split('@')[0].slice(0, 30), 30, 'Name'),
      icon: '💪',
      created_at: now(),
    };
    write('users', [...users, user]);
    const session = { user: { id: user.id, email: user.email } };
    setSession(session);
    return session;
  },

  async signOut() {
    setSession(null);
  },
};

// ---------- users ----------

export async function getCurrentUser(): Promise<User | null> {
  const session = readSession();
  if (!session) return null;
  return read('users').find((u) => u.id === session.user.id) ?? null;
}

export async function updateProfile(changes: { name?: string; icon?: string }): Promise<User> {
  const userId = requireUserId();
  const users = read('users');
  const user = users.find((u) => u.id === userId);
  if (!user) throw new Error('User not found');
  if (changes.name !== undefined) user.name = validateName(changes.name, 30, 'Name');
  if (changes.icon !== undefined) user.icon = changes.icon.trim() || '💪';
  write('users', users);
  return user;
}

// ---------- boards ----------

const INVITE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no O/0/I/1

function generateInviteCode(existing: Set<string>): string {
  for (;;) {
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += INVITE_ALPHABET[Math.floor(Math.random() * INVITE_ALPHABET.length)];
    }
    if (!existing.has(code)) return code;
  }
}

function membershipOf(boardId: string, userId: string) {
  return read('board_members').find((m) => m.board_id === boardId && m.user_id === userId);
}

/** Returns the board if the current user is a member, else throws (same error as not found). */
function requireMemberBoard(boardId: string) {
  const userId = requireUserId();
  const board = read('boards').find((b) => b.id === boardId);
  const membership = board && membershipOf(boardId, userId);
  if (!board || !membership) throw new Error('Board not found');
  return { board, membership, userId };
}

function requireOwnerBoard(boardId: string) {
  const ctx = requireMemberBoard(boardId);
  if (ctx.membership.role !== 'owner') throw new Error('Only the board owner can do that');
  return ctx;
}

function validateEndsAt(endsAt: DateString | null, startsAt: DateString) {
  if (endsAt === null) return null;
  if (!isValidDateString(endsAt)) throw new Error('End date is not a valid date');
  if (endsAt < startsAt) throw new Error('End date must be on or after the start date');
  return endsAt;
}

export async function listMyBoards(): Promise<BoardSummary[]> {
  const userId = requireUserId();
  const members = read('board_members');
  const boards = read('boards');
  return members
    .filter((m) => m.user_id === userId)
    .map((m) => {
      const board = boards.find((b) => b.id === m.board_id)!;
      return {
        ...board,
        role: m.role,
        member_count: members.filter((x) => x.board_id === board.id).length,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function getBoard(boardId: string): Promise<BoardSummary> {
  const { board, membership } = requireMemberBoard(boardId);
  return {
    ...board,
    role: membership.role,
    member_count: read('board_members').filter((m) => m.board_id === boardId).length,
  };
}

export async function createBoard(input: {
  name: string;
  icon?: string;
  ends_at?: DateString | null;
}): Promise<Board> {
  const userId = requireUserId();
  const boards = read('boards');
  const startsAt = today();
  const board: Board = {
    id: newId(),
    name: validateName(input.name, 40, 'Board name'),
    icon: input.icon?.trim() || '🏋️',
    owner_id: userId,
    invite_code: generateInviteCode(new Set(boards.map((b) => b.invite_code))),
    starts_at: startsAt,
    ends_at: validateEndsAt(input.ends_at ?? null, startsAt),
    created_at: now(),
  };
  write('boards', [...boards, board]);
  write('board_members', [
    ...read('board_members'),
    { board_id: board.id, user_id: userId, role: 'owner', joined_at: now() },
  ]);
  return board;
}

export async function updateBoard(
  boardId: string,
  changes: { name?: string; icon?: string; ends_at?: DateString | null }
): Promise<Board> {
  requireOwnerBoard(boardId);
  const boards = read('boards');
  const board = boards.find((b) => b.id === boardId)!;
  if (changes.name !== undefined) board.name = validateName(changes.name, 40, 'Board name');
  if (changes.icon !== undefined) board.icon = changes.icon.trim() || '🏋️';
  if (changes.ends_at !== undefined)
    board.ends_at = validateEndsAt(changes.ends_at, board.starts_at);
  write('boards', boards);
  return board;
}

export async function deleteBoard(boardId: string): Promise<void> {
  requireOwnerBoard(boardId);
  write(
    'boards',
    read('boards').filter((b) => b.id !== boardId)
  );
  write(
    'board_members',
    read('board_members').filter((m) => m.board_id !== boardId)
  );
}

export async function regenerateInviteCode(boardId: string): Promise<string> {
  requireOwnerBoard(boardId);
  const boards = read('boards');
  const board = boards.find((b) => b.id === boardId)!;
  board.invite_code = generateInviteCode(new Set(boards.map((b) => b.invite_code)));
  write('boards', boards);
  return board.invite_code;
}

/** Joins the board with this invite code. Joining a board you're already on is a no-op. */
export async function joinBoardByCode(code: string): Promise<Board> {
  const userId = requireUserId();
  const board = read('boards').find((b) => b.invite_code === code.trim().toUpperCase());
  if (!board) throw new Error('Invite code not found');
  if (membershipOf(board.id, userId)) return board;
  if (isBoardEnded(board, today())) throw new Error('This board has ended');
  write('board_members', [
    ...read('board_members'),
    { board_id: board.id, user_id: userId, role: 'member', joined_at: now() },
  ]);
  return board;
}

export async function leaveBoard(boardId: string): Promise<void> {
  const { membership, userId } = requireMemberBoard(boardId);
  if (membership.role === 'owner') {
    throw new Error("Owners can't leave their board — delete it instead");
  }
  write(
    'board_members',
    read('board_members').filter((m) => !(m.board_id === boardId && m.user_id === userId))
  );
}

export async function removeMember(boardId: string, memberUserId: string): Promise<void> {
  const { userId } = requireOwnerBoard(boardId);
  if (memberUserId === userId) throw new Error("You can't remove yourself");
  write(
    'board_members',
    read('board_members').filter((m) => !(m.board_id === boardId && m.user_id === memberUserId))
  );
}

export async function getBoardMembers(boardId: string): Promise<BoardMemberWithUser[]> {
  requireMemberBoard(boardId);
  const users = read('users');
  return read('board_members')
    .filter((m) => m.board_id === boardId)
    .map((m) => ({ ...m, user: users.find((u) => u.id === m.user_id)! }));
}

// ---------- logs ----------

function sharesABoard(a: string, b: string) {
  const members = read('board_members');
  const boardsOfA = new Set(members.filter((m) => m.user_id === a).map((m) => m.board_id));
  return members.some((m) => m.user_id === b && boardsOfA.has(m.board_id));
}

export async function getTodayLog(): Promise<Log | null> {
  const userId = requireUserId();
  const date = today();
  return read('logs').find((l) => l.user_id === userId && l.date === date) ?? null;
}

export interface LogInput {
  activity: ActivityType;
  duration_min?: number | null;
  note?: string | null;
}

function validateLogInput(input: LogInput) {
  if (!ACTIVITY_TYPES.includes(input.activity)) throw new Error('Pick an activity');
  const duration = input.duration_min ?? null;
  if (duration !== null && (!Number.isInteger(duration) || duration < 1 || duration > 600)) {
    throw new Error('Duration must be a whole number of minutes between 1 and 600');
  }
  const note = input.note?.trim() || null;
  if (note && note.length > 280) throw new Error('Note must be 280 characters or fewer');
  return { activity: input.activity, duration_min: duration, note };
}

/** Creates today's log, or updates it if one exists (one log per user per day). */
export async function upsertTodayLog(input: LogInput): Promise<Log> {
  const userId = requireUserId();
  const fields = validateLogInput(input);
  const logs = read('logs');
  const date = today();
  const existing = logs.find((l) => l.user_id === userId && l.date === date);
  if (existing) {
    Object.assign(existing, fields, { updated_at: now() });
    write('logs', logs);
    return existing;
  }
  const log: Log = {
    id: newId(),
    user_id: userId,
    date,
    ...fields,
    created_at: now(),
    updated_at: now(),
  };
  write('logs', [...logs, log]);
  return log;
}

export async function deleteTodayLog(): Promise<void> {
  const userId = requireUserId();
  const date = today();
  write(
    'logs',
    read('logs').filter((l) => !(l.user_id === userId && l.date === date))
  );
}

/**
 * Lists logs, newest first.
 * - No `boardId`: the given user's logs (default: current user). Other users' logs are only
 *   readable if you share a board with them.
 * - With `boardId`: logs of that board's members (optionally one user). Pass the board's
 *   period as `from`/`to` to score it.
 */
export async function listLogs(
  filter: { userId?: string; boardId?: string; from?: DateString; to?: DateString } = {}
): Promise<Log[]> {
  const me = requireUserId();
  let userIds: Set<string>;

  if (filter.boardId) {
    requireMemberBoard(filter.boardId);
    userIds = new Set(
      read('board_members')
        .filter((m) => m.board_id === filter.boardId)
        .map((m) => m.user_id)
    );
    if (filter.userId) {
      userIds = userIds.has(filter.userId) ? new Set([filter.userId]) : new Set();
    }
  } else {
    const target = filter.userId ?? me;
    if (target !== me && !sharesABoard(me, target)) throw new Error('User not found');
    userIds = new Set([target]);
  }

  return read('logs')
    .filter(
      (l) =>
        userIds.has(l.user_id) &&
        (!filter.from || l.date >= filter.from) &&
        (!filter.to || l.date <= filter.to)
    )
    .sort((a, b) => b.date.localeCompare(a.date) || b.created_at.localeCompare(a.created_at));
}
