import { beforeEach, describe, expect, it } from 'vitest';
import { auth, getTodayLog } from '@/lib/mockDb';
import { byText, click, labelled, renderApp, submit, text, type } from '@/test/render';

function radio(c: HTMLElement, value: string) {
  return [...c.querySelectorAll<HTMLInputElement>('input[type="radio"]')].find(
    (r) => r.value === value
  )!;
}

describe('Today page: logging', () => {
  beforeEach(async () => {
    await auth.signIn('alex@example.com', 'x'); // seed: not logged today, logged yesterday
  });

  it('prompts to log and shows the streak', async () => {
    const c = await renderApp('/today');
    expect(text(c.querySelector('h1'))).toBe('Did you train today?');
    expect(c.textContent).toMatch(/\d+-day streak — keep it alive/);
    expect(byText(c, 'button', 'Log today')).toBeTruthy();
  });

  it('logs a workout with duration and note, then shows the stamp card', async () => {
    const c = await renderApp('/today');
    await click(byText(c, 'button', 'Log today'));
    await click(radio(c, 'run'));
    await type(labelled(c, 'Minutes (optional)'), '35');
    await type(labelled(c, 'Note (optional)'), 'Easy 5k');
    expect(c.textContent).toContain('7/280');
    await submit(c.querySelector('form')!);

    expect(await getTodayLog()).toMatchObject({
      activity: 'run',
      duration_min: 35,
      note: 'Easy 5k',
    });
    expect(text(c.querySelector('h1'))).toBe('Done for today');
    const card = c.querySelector('[aria-label="Today\'s log"]');
    expect(text(card)).toMatch(/Run35 min“Easy 5k”/);
    expect(card?.querySelector('[class*="animate"]')).not.toBeNull();
  });

  it('requires an activity', async () => {
    const c = await renderApp('/today');
    await click(byText(c, 'button', 'Log today'));
    await submit(c.querySelector('form')!);
    expect(text(c.querySelector('[role="alert"]'))).toBe('Pick an activity');
    expect(await getTodayLog()).toBeNull();
  });

  it('shows validation errors from the data layer', async () => {
    const c = await renderApp('/today');
    await click(byText(c, 'button', 'Log today'));
    await click(radio(c, 'gym'));
    await type(labelled(c, 'Minutes (optional)'), '900');
    await submit(c.querySelector('form')!);
    expect(text(c.querySelector('[role="alert"]'))).toMatch(/between 1 and 600/);
  });

  it('cancel closes the form', async () => {
    const c = await renderApp('/today');
    await click(byText(c, 'button', 'Log today'));
    await click(byText(c, 'button', 'Cancel'));
    expect(c.querySelector('form')).toBeNull();
  });
});

describe("Today page: editing today's log", () => {
  beforeEach(async () => {
    await auth.signIn('sam@example.com', 'x'); // seed: Sam has logged today
  });

  it('shows the existing log with edit and delete', async () => {
    const c = await renderApp('/today');
    expect(text(c.querySelector('h1'))).toBe('Done for today');
    expect(byText(c, 'button', 'Edit')).toBeTruthy();
    expect(byText(c, 'button', 'Delete')).toBeTruthy();
  });

  it('edits the log with the form prefilled', async () => {
    const before = (await getTodayLog())!;
    const c = await renderApp('/today');
    await click(byText(c, 'button', 'Edit'));
    expect(radio(c, before.activity).checked).toBe(true);
    await click(radio(c, 'yoga'));
    await type(labelled(c, 'Note (optional)'), 'Stretch day');
    await click(byText(c, 'button', 'Save changes'));
    const after = (await getTodayLog())!;
    expect(after).toMatchObject({ id: before.id, activity: 'yoga', note: 'Stretch day' });
    expect(text(c.querySelector('[aria-label="Today\'s log"]'))).toMatch(/Yoga.*“Stretch day”/);
  });

  it('deletes the log after confirming', async () => {
    const c = await renderApp('/today');
    await click(byText(c, 'button', 'Delete'));
    expect(await getTodayLog()).not.toBeNull();
    await click(byText(c, 'button', 'Confirm delete'));
    expect(await getTodayLog()).toBeNull();
    expect(text(c.querySelector('h1'))).toBe('Did you train today?');
  });
});

describe('Today page: boards snapshot', () => {
  beforeEach(async () => {
    await auth.signIn('alex@example.com', 'x');
  });

  function snapshot(c: HTMLElement, name: string) {
    return [...c.querySelectorAll('[aria-labelledby="today-boards"] li')].find((li) =>
      text(li).includes(name)
    );
  }

  it('lists my active boards with my rank and who still has to log', async () => {
    const c = await renderApp('/today');
    const office = snapshot(c, 'Office Lifters');
    expect(office?.querySelector('a')?.getAttribute('href')).toBe('/boards/board-office');
    expect(text(office)).toMatch(/1 of 3 logged today/);
    expect(text(office)).toMatch(/Still to log: (You, Jordan|Jordan, You)/);
    expect(text(office)).toMatch(/1st$/);
  });

  it('updates after logging', async () => {
    const c = await renderApp('/today');
    await click(byText(c, 'button', 'Log today'));
    await click(radio(c, 'gym'));
    await submit(c.querySelector('form')!);
    expect(text(snapshot(c, 'Office Lifters'))).toMatch(
      /2 of 3 logged today.*Still to log: Jordan/
    );
    expect(text(snapshot(c, 'Housemates'))).toMatch(/Everyone's logged today/);
  });

  it('nudges me to start or join a board when I have none', async () => {
    await auth.signUp('newbie@example.com', 'secret1');
    const c = await renderApp('/today');
    expect(c.textContent).toMatch(/No active boards/);
    expect(c.querySelector('[aria-labelledby="today-boards"] a[href="/boards"]')).not.toBeNull();
  });
});

describe('Today page: the gerbil', () => {
  beforeEach(async () => {
    await auth.signIn('alex@example.com', 'x'); // seed: streak alive, not logged today
  });

  it('speaks to your situation and gives another line when tapped', async () => {
    const c = await renderApp('/today');
    const bubble = () => text(c.querySelector('figcaption'));
    const first = bubble();
    expect(first.length).toBeGreaterThan(0);
    await click(c.querySelector('button[aria-label="Ask the gerbil for another line"]')!);
    expect(bubble()).not.toBe(first);
  });
});
