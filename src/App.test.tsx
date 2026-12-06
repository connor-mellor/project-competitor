import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import App from './App';
import { AuthProvider } from '@/hooks/AuthProvider';
import { auth } from '@/lib/mockDb';

// Tell React this is a test environment so act() works without warnings.
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;

async function render(path: string) {
  await act(async () => {
    root.render(
      <MemoryRouter initialEntries={[path]}>
        <AuthProvider>
          <App />
        </AuthProvider>
      </MemoryRouter>
    );
  });
}

beforeEach(() => {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe('App routing', () => {
  it('shows the login form when signed out', async () => {
    await render('/today');
    expect(container.textContent).toMatch(/log in/i);
  });

  describe('when signed in', () => {
    beforeEach(async () => {
      await auth.signIn('alex@example.com', 'x');
    });

    it.each([
      ['/', 'LOG TODAY'],
      ['/today', 'LOG TODAY'],
      ['/boards', 'MY BOARDS'],
      ['/boards/board-office', 'THE BOARD'],
      ['/join/PUMP42', 'JOIN BOARD'],
      ['/stats', 'MY STATS'],
      ['/profile', 'MY PROFILE'],
      ['/dashboard', 'LOG TODAY'], // removed routes fall back to /today
    ])('%s renders %s', async (path, heading) => {
      await render(path);
      expect(container.querySelector('h1')?.textContent?.replace(/\s+/g, ' ').trim()).toBe(heading);
    });

    it('nav has exactly Today, Boards, Stats and Profile', async () => {
      await render('/today');
      const links = [...container.querySelectorAll('nav a')].map((a) => a.getAttribute('href'));
      expect(links).toEqual(['/today', '/boards', '/stats', '/profile']);
    });
  });
});
