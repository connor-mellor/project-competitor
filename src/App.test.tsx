import { act } from 'react';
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
      ['/boards', 'MY BOARDS'],
      ['/stats', 'MY STATS'],
      ['/profile', 'MY PROFILE'],
      ['/dashboard', 'Did you train today?'], // removed routes fall back to /today
    ])('%s renders %s', async (path, title) => {
      expect(heading(await renderApp(path))).toBe(title);
    });

    it('nav has exactly Today, Boards, Stats and Profile', async () => {
      const c = await renderApp('/today');
      const links = [...c.querySelectorAll('nav a')].map((a) => a.getAttribute('href'));
      expect(links).toEqual(['/today', '/boards', '/stats', '/profile']);
    });

    it('keeps closed-nav links out of the tab order; opens and closes with Escape', async () => {
      const c = await renderApp('/today');
      const toggle = c.querySelector<HTMLButtonElement>('nav button[aria-expanded]')!;
      const links = () => c.querySelector('nav a')!.parentElement!.parentElement!;
      expect(links().hasAttribute('inert')).toBe(true);

      await click(toggle);
      expect(toggle.getAttribute('aria-expanded')).toBe('true');
      expect(links().hasAttribute('inert')).toBe(false);

      await act(async () => {
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      });
      expect(toggle.getAttribute('aria-expanded')).toBe('false');
    });

    it('has a skip link to the main content', async () => {
      const c = await renderApp('/today');
      const skip = c.querySelector('a[href="#main"]');
      expect(skip?.textContent).toBe('Skip to content');
      expect(c.querySelector('main#main')).not.toBeNull();
    });
  });
});
