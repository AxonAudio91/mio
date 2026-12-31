import { createTestHarness } from 'wrangler';
import { afterAll, beforeAll, expect, it } from 'vitest';

const server = createTestHarness({
  root: process.cwd(),
  workers: [{ config: { name: 'prova-motore', main: 'test/server/motore-sul-server.ts', compatibility_date: '2026-12-01' } }],
});
beforeAll(async () => {
  await server.listen();
});
afterAll(() => server.close());

it('il motore gioca una partita intera sul server', async () => {
  for (const seme of [7, 8]) {
    const r = await server.fetch(`/?seme=${seme}`);
    expect(await r.json()).toMatchObject({ finita: true });
  }
});
