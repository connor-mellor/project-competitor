import { beforeEach, describe, expect, it } from 'vitest';
import { auth, getCurrentUser } from '@/lib/mockDb';
import { byText, click, labelled, renderApp, submit, text, type } from '@/test/render';

describe('Profile page', () => {
  beforeEach(async () => {
    await auth.signIn('alex@example.com', 'x');
  });

  it('shows my name, email and icon', async () => {
    const c = await renderApp('/profile');
    expect(c.textContent).toContain('alex@example.com');
    expect(c.textContent).toContain('Alex');
    expect(labelled(c, 'Display name').value).toBe('Alex');
  });

  it('updates name and icon', async () => {
    const c = await renderApp('/profile');
    await type(labelled(c, 'Display name'), 'Big Al');
    const radio = [...c.querySelectorAll<HTMLInputElement>('input[type="radio"]')].find(
      (r) => r.value === '🐹'
    )!;
    await click(radio);
    await submit(c.querySelector('form')!);
    expect(await getCurrentUser()).toMatchObject({ name: 'Big Al', icon: '🐹' });
    expect(byText(c, '[role="status"]', 'Saved')).toBeTruthy();
    expect(text(c.querySelector('p[class*="name"]'))).toBe('Big Al');
  });

  it('shows validation errors inline', async () => {
    const c = await renderApp('/profile');
    await type(labelled(c, 'Display name'), ' ');
    await submit(c.querySelector('form')!);
    expect(text(c.querySelector('[role="alert"]'))).toMatch(/1–30 characters/);
  });

  it('signs out', async () => {
    const c = await renderApp('/profile');
    await click(byText(c, 'button', 'Sign out'));
    expect(await auth.getSession()).toBeNull();
    expect(c.textContent).toMatch(/log in/i);
  });
});
