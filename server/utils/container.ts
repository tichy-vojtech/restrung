import { parseEnv } from '../config/env';
import { createDatabase } from '../db/client';
import { createDrizzleDatabaseProbe } from '../repositories/drizzle-database-probe';
import { createHealthService, type HealthService } from '../services/health';

/**
 * Composition root. The only place where services meet their concrete dependencies.
 */
export interface Container {
  health: HealthService;
  dispose(): Promise<void>;
}

let container: Container | undefined;

export function useContainer(): Container {
  container ??= createContainer();
  return container;
}

function createContainer(): Container {
  const env = parseEnv(process.env);
  const database = createDatabase(env.DATABASE_URL);

  return {
    health: createHealthService({
      databaseProbe: createDrizzleDatabaseProbe(database.db),
      logger: console,
    }),
    dispose: () => database.close(),
  };
}
