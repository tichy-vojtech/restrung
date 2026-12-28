import { sql } from 'drizzle-orm';
import type { Database } from '../db/client';
import type { DatabaseProbe } from '../services/health';

export function createDrizzleDatabaseProbe(db: Database): DatabaseProbe {
  return {
    async ping() {
      await db.execute(sql`select 1`);
    },
  };
}
