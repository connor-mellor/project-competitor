import { describe, expect, it } from 'vitest';
import { getCurrentUser } from '@/lib/mockDb';
import { byText, click, labelled, renderApp, submit, text, type } from '@/test/render';

describe('Login and sign-up', () => {
  it('logs in with a seeded account', async () => {
    const c = await renderApp('/today');
    expect(text(c.querySelector('h1'))).toBe('Log in');
    await type(labelled(c, 'Email'), 'alex@example.com');
    await type(labelled(c, 'Password'), 'anything');
    await submit(c.querySelector('form')!);
    expect(text(c.querySelector('h1'))).toBe('Did you train today?');
  });

  it('shows an error for unknown accounts and missing fields', async () => {
    const c = await renderApp('/today');
    await submit(c.querySelector('form')!);
    expect(text(c.querySelector('[role="alert"]'))).toBe('Enter both email and password.');
    await type(labelled(c, 'Email'), 'nobody@example.com');
    await type(labelled(c, 'Password'), 'x');
    await submit(c.querySelector('form')!);
    expect(text(c.querySelector('[role="alert"]'))).toBe('Invalid login credentials');
  });

  it('signs up with a name and lands in the app', async () => {
    const c = await renderApp('/today');
    await click(byText(c, 'button', 'Need an account? Sign up'));
    expect(text(c.querySelector('h1'))).toBe('Sign up');
    await type(labelled(c, 'Name'), 'Robin');
    await type(labelled(c, 'Email'), 'robin@example.com');
    await type(labelled(c, 'Password'), 'secret1');
    await submit(c.querySelector('form')!);
    expect(await getCurrentUser()).toMatchObject({ name: 'Robin', email: 'robin@example.com' });
    expect(text(c.querySelector('h1'))).toBe('Did you train today?');
  });

  it('validates sign-up passwords', async () => {
    const c = await renderApp('/today');
    await click(byText(c, 'button', 'Need an account? Sign up'));
    await type(labelled(c, 'Email'), 'robin@example.com');
    await type(labelled(c, 'Password'), '123');
    await submit(c.querySelector('form')!);
    expect(text(c.querySelector('[role="alert"]'))).toMatch(/at least 6 characters/);
  });
});
