import { beforeEach, describe, expect, it } from 'vitest';
import { auth, getBoard, getBoardMembers, listMyBoards } from '@/lib/mockDb';
import { byText, click, heading, labelled, renderApp, submit, text, type } from '@/test/render';

async function confirm(c: HTMLElement, label: string) {
  await click(byText(c, 'button', label));
  await click(byText(c, 'button', /confirm/i));
}

describe('Board management (owner)', () => {
  beforeEach(async () => {
    await auth.signIn('alex@example.com', 'x'); // owns Office Lifters
  });

  it('renames the board and changes the end date', async () => {
    const c = await renderApp('/boards/board-office');
    await type(labelled(c, 'Board name'), 'Desk Destroyers');
    await type(labelled(c, 'End date (optional)'), '');
    await submit(byText(c, 'button', 'Save changes').closest('form')!);
    expect(heading(c)).toBe('Desk Destroyers');
    expect(c.textContent).toMatch(/Ongoing/);
    expect(byText(c, '[role="status"]', 'Saved')).toBeTruthy();
    expect((await getBoard('board-office')).ends_at).toBeNull();
  });

  it('shows errors inline', async () => {
    const c = await renderApp('/boards/board-office');
    await type(labelled(c, 'Board name'), '   ');
    await submit(byText(c, 'button', 'Save changes').closest('form')!);
    expect(text(c.querySelector('[role="alert"]'))).toMatch(/1–40 characters/);
  });

  it('regenerates the invite code', async () => {
    const c = await renderApp('/boards/board-office');
    await click(byText(c, 'button', 'New invite code'));
    const code = (await getBoard('board-office')).invite_code;
    expect(code).not.toBe('PUMP42');
    expect(c.textContent).toContain(code);
  });

  it('removes a member after confirming', async () => {
    const c = await renderApp('/boards/board-office');
    await click(byText(c, 'button', 'Remove'));
    expect(await getBoardMembers('board-office')).toHaveLength(3); // armed, not yet removed
    await click(byText(c, 'button', 'Confirm remove'));
    expect(await getBoardMembers('board-office')).toHaveLength(2);
    expect(c.querySelectorAll('ol[aria-label="Standings"] > li')).toHaveLength(2);
  });

  it('deletes the board and returns to the list', async () => {
    const c = await renderApp('/boards/board-office');
    await confirm(c, 'Delete board');
    expect(heading(c)).toBe('MY BOARDS');
    expect((await listMyBoards()).map((b) => b.id)).toEqual(['board-house']);
  });
});

describe('Board management (member)', () => {
  beforeEach(async () => {
    await auth.signIn('alex@example.com', 'x'); // member of Housemates
  });

  it('has no owner settings but can leave', async () => {
    const c = await renderApp('/boards/board-house');
    expect(c.textContent).not.toMatch(/Board settings/);
    await confirm(c, 'Leave board');
    expect(heading(c)).toBe('MY BOARDS');
    expect((await listMyBoards()).map((b) => b.id)).toEqual(['board-office']);
  });
});
