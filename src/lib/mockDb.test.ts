import { describe, expect, it } from 'vitest';
import { addSession, getSessions } from './mockDb';

describe('mockDb', () => {
  it('persists a new session', async () => {
    const before = (await getSessions()).length;
    await addSession(2);
    expect(await getSessions()).toHaveLength(before + 1);
  });
});
