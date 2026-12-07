import { beforeEach, describe, expect, it } from 'vitest';
import { auth } from '@/lib/mockDb';
import { click, heading, renderApp } from '@/test/render';

describe('App routing', () => {
  it('shows the login form when signed out', async () => {
    const c = await renderApp('/today');
    expect(c.textContent).toMatch(/log in/i);
  });

  describe('when signed in', () => {
    beforeEach(async () => {
      await auth.signIn('alex@example.com', 'x');
    });

    it.each([
      ['/', 'Did you train today?'],
      ['/today', 'Did you train today?'],
      ['/boards', 'My boards'],
      ['/stats', 'My stats'],
      ['/profile', 'My profile'],
      ['/dashboard', 'Did you train today?'], // removed routes fall back to /today
    ])('%s renders %s', async (path, title) => {
      expect(heading(await renderApp(path))).toBe(title);
    });

    it('nav has exactly Today, Boards, Stats and Profile', async () => {
      const c = await renderApp('/today');
      const links = [...c.querySelectorAll('nav a')].map((a) => a.getAttribute('href'));
      expect(links).toEqual(['/today', '/boards', '/stats', '/profile']);
    });

    it('marks the current tab and moves between tabs', async () => {
      const c = await renderApp('/today');
      const current = () => c.querySelector('nav a[aria-current="page"]')?.getAttribute('href');
      expect(current()).toBe('/today');
      expect(c.querySelector('nav [inert], nav button[aria-expanded]')).toBeNull();
      await click(c.querySelector('nav a[href="/stats"]')!);
      expect(current()).toBe('/stats');
      expect(heading(c)).toBe('My stats');
    });

    it('has a skip link to the main content', async () => {
      const c = await renderApp('/today');
      const skip = c.querySelector('a[href="#main"]');
      expect(skip?.textContent).toBe('Skip to content');
      expect(c.querySelector('main#main')).not.toBeNull();
    });
  });
});
