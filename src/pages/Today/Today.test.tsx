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
