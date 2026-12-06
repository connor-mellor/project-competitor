import { beforeEach, describe, expect, it } from 'vitest';
import {
  auth,
  createBoard,
  deleteBoard,
  deleteTodayLog,
  getBoard,
  getBoardMembers,
  getCurrentUser,
  getTodayLog,
  joinBoardByCode,
  leaveBoard,
  listLogs,
  listMyBoards,
  regenerateInviteCode,
  removeMember,
  updateBoard,
  updateProfile,
  upsertTodayLog,
} from './mockDb';
import { addDays, toDateString } from './dates';

const signInAs = (name: string) => auth.signIn(`${name}@example.com`, 'x');

beforeEach(async () => {
  await signInAs('alex');
});

describe('seed data', () => {
  it('resolves relative date tokens', async () => {
    const board = await getBoard('board-office');
    expect(board.starts_at).toBe(addDays(toDateString(), -42));
    expect(board.ends_at).toBe(addDays(toDateString(), 24));
  });
});

describe('auth', () => {
  it('rejects unknown emails and empty passwords', async () => {
    await expect(auth.signIn('nobody@example.com', 'x')).rejects.toThrow('Invalid login');
    await expect(auth.signIn('alex@example.com', '')).rejects.toThrow('Invalid login');
  });

  it('signs up a new user and rejects duplicates', async () => {
    await auth.signUp('New.Person@example.com', 'secret1');
    const me = await getCurrentUser();
    expect(me?.email).toBe('new.person@example.com');
    expect(me?.name).toBe('new.person');
    await expect(auth.signUp('new.person@example.com', 'secret1')).rejects.toThrow(
      'already exists'
    );
  });

  it('requires a session for data access', async () => {
    await auth.signOut();
    await expect(listMyBoards()).rejects.toThrow('signed in');
  });
});

describe('profile', () => {
  it('updates name and icon with validation', async () => {
    const user = await updateProfile({ name: '  Big Al  ', icon: '🐹' });
    expect(user).toMatchObject({ name: 'Big Al', icon: '🐹' });
    await expect(updateProfile({ name: ' ' })).rejects.toThrow('1–30');
  });
});

describe('boards', () => {
  it('lists only my boards with role and member count', async () => {
    const boards = await listMyBoards();
    expect(boards.map((b) => [b.id, b.role, b.member_count])).toEqual([
      ['board-house', 'member', 3],
      ['board-office', 'owner', 3],
    ]);
  });

  it('hides boards I am not on', async () => {
    await signInAs('jordan');
    await expect(getBoard('board-house')).rejects.toThrow('Board not found');
  });

  it('creates a board with the creator as owner and a valid invite code', async () => {
    const board = await createBoard({ name: ' Lunch Crew ' });
    expect(board.name).toBe('Lunch Crew');
    expect(board.starts_at).toBe(toDateString());
    expect(board.invite_code).toMatch(/^[A-HJ-NP-Z2-9]{6}$/);
    const members = await getBoardMembers(board.id);
    expect(members).toHaveLength(1);
    expect(members[0]).toMatchObject({ user_id: 'user-alex', role: 'owner' });
  });

  it('validates board name and end date', async () => {
    await expect(createBoard({ name: '' })).rejects.toThrow('1–40');
    await expect(createBoard({ name: 'x'.repeat(41) })).rejects.toThrow('1–40');
    await expect(createBoard({ name: 'X', ends_at: addDays(toDateString(), -1) })).rejects.toThrow(
      'on or after'
    );
    await expect(createBoard({ name: 'X', ends_at: '2026-02-30' })).rejects.toThrow('valid date');
  });

  it('only lets the owner manage the board', async () => {
    await signInAs('sam');
    await expect(updateBoard('board-office', { name: 'Mine now' })).rejects.toThrow('owner');
    await expect(regenerateInviteCode('board-office')).rejects.toThrow('owner');
    await expect(removeMember('board-office', 'user-jordan')).rejects.toThrow('owner');
    await expect(deleteBoard('board-office')).rejects.toThrow('owner');
  });

  it('lets the owner rename, regenerate the code and remove members', async () => {
    await updateBoard('board-office', { name: 'Renamed', ends_at: null });
    expect((await getBoard('board-office')).name).toBe('Renamed');
    const code = await regenerateInviteCode('board-office');
    expect(code).not.toBe('PUMP42');
    await expect(joinBoardByCode('PUMP42')).rejects.toThrow('Invite code not found');
    await removeMember('board-office', 'user-jordan');
    expect((await getBoardMembers('board-office')).map((m) => m.user_id)).not.toContain(
      'user-jordan'
    );
    await expect(removeMember('board-office', 'user-alex')).rejects.toThrow('yourself');
  });

  it('deleting a board removes its memberships', async () => {
    await deleteBoard('board-office');
    await signInAs('sam');
    expect((await listMyBoards()).map((b) => b.id)).toEqual(['board-house']);
  });
});

describe('membership', () => {
  it('joins by code (case-insensitive) and is a no-op when already a member', async () => {
    await signInAs('casey');
    await joinBoardByCode(' pump42 ');
    await joinBoardByCode('PUMP42');
    const members = await getBoardMembers('board-office');
    expect(members.filter((m) => m.user_id === 'user-casey')).toHaveLength(1);
    expect(members.find((m) => m.user_id === 'user-casey')?.role).toBe('member');
  });

  it('rejects unknown codes and ended boards', async () => {
    await expect(joinBoardByCode('ZZZZZZ')).rejects.toThrow('Invite code not found');
    const board = await createBoard({ name: 'Old', ends_at: toDateString() });
    // Simulate time passing: move the board into the past.
    const boards = JSON.parse(localStorage.getItem('mockdb:boards')!);
    const row = boards.find((b: { id: string }) => b.id === board.id);
    row.starts_at = row.ends_at = addDays(toDateString(), -1);
    localStorage.setItem('mockdb:boards', JSON.stringify(boards));
    await signInAs('casey');
    await expect(joinBoardByCode(board.invite_code)).rejects.toThrow('This board has ended');
  });

  it('members can leave but owners cannot', async () => {
    await expect(leaveBoard('board-office')).rejects.toThrow("Owners can't leave");
    await leaveBoard('board-house');
    expect((await listMyBoards()).map((b) => b.id)).toEqual(['board-office']);
  });
});

describe('logs', () => {
  it('creates one log per day and updates it on re-log', async () => {
    expect(await getTodayLog()).toBeNull(); // seed: Alex hasn't logged today
    const first = await upsertTodayLog({ activity: 'gym', note: '  Legs  ' });
    expect(first).toMatchObject({ date: toDateString(), note: 'Legs', duration_min: null });
    const second = await upsertTodayLog({ activity: 'run', duration_min: 30, note: '' });
    expect(second.id).toBe(first.id);
    expect(second).toMatchObject({ activity: 'run', duration_min: 30, note: null });
    const todays = (await listLogs()).filter((l) => l.date === toDateString());
    expect(todays).toHaveLength(1);
  });

  it('validates log input', async () => {
    // @ts-expect-error invalid activity on purpose
    await expect(upsertTodayLog({ activity: 'nap' })).rejects.toThrow('Pick an activity');
    await expect(upsertTodayLog({ activity: 'gym', duration_min: 0 })).rejects.toThrow('Duration');
    await expect(upsertTodayLog({ activity: 'gym', duration_min: 12.5 })).rejects.toThrow(
      'Duration'
    );
    await expect(upsertTodayLog({ activity: 'gym', note: 'x'.repeat(281) })).rejects.toThrow('280');
  });

  it("deletes only today's log", async () => {
    const before = (await listLogs()).length;
    await upsertTodayLog({ activity: 'gym' });
    await deleteTodayLog();
    expect(await getTodayLog()).toBeNull();
    expect(await listLogs()).toHaveLength(before);
  });

  it('lists board logs for members only, newest first', async () => {
    const logs = await listLogs({ boardId: 'board-office' });
    const users = new Set(logs.map((l) => l.user_id));
    expect([...users].sort()).toEqual(['user-alex', 'user-jordan', 'user-sam']);
    expect(logs[0].date >= logs[logs.length - 1].date).toBe(true);
  });

  it("only exposes other users' logs to people who share a board", async () => {
    await expect(listLogs({ userId: 'user-sam' })).resolves.not.toHaveLength(0);
    await signInAs('jordan');
    await expect(listLogs({ userId: 'user-casey' })).rejects.toThrow('User not found');
  });
});
