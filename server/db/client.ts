import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

const CONNECT_TIMEOUT_SECONDS = 5;
const CLOSE_TIMEOUT_SECONDS = 5;

export function createDatabase(url: string) {
  // The connection is opened lazily, on the first query.
  const client = postgres(url, { connect_timeout: CONNECT_TIMEOUT_SECONDS });

  return {
    db: drizzle(client, { schema }),
    close: () => client.end({ timeout: CLOSE_TIMEOUT_SECONDS }),
  };
}

export type Database = ReturnType<typeof createDatabase>['db'];
