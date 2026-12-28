import { afterAll, describe, expect, it } from 'vitest';
import { parseEnv } from '../../server/config/env';
import { createDatabase } from '../../server/db/client';
import { createDrizzleDatabaseProbe } from '../../server/repositories/drizzle-database-probe';

describe('drizzle database probe', () => {
  const env = parseEnv(process.env);
  const database = createDatabase(env.DATABASE_URL);

  afterAll(() => database.close());

  it('resolves against a running database', async () => {
    const probe = createDrizzleDatabaseProbe(database.db);

    await expect(probe.ping()).resolves.toBeUndefined();
  });

  it('rejects when the database is unreachable', async () => {
    const unreachable = new URL(env.DATABASE_URL);
    unreachable.hostname = '127.0.0.1';
    unreachable.port = '1';
    const offline = createDatabase(unreachable.toString());
    const probe = createDrizzleDatabaseProbe(offline.db);

    await expect(probe.ping()).rejects.toThrow();
    await offline.close();
  });
});
