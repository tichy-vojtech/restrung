import type { HealthReport } from '#shared/schemas/health';

/** Port implemented by the persistence layer. */
export interface DatabaseProbe {
  /** Resolves when the database answers a query and rejects otherwise. */
  ping(): Promise<void>;
}

export interface HealthService {
  check(): Promise<HealthReport>;
}

interface HealthServiceDependencies {
  databaseProbe: DatabaseProbe;
  logger: Pick<Console, 'error'>;
}

export function createHealthService({
  databaseProbe,
  logger,
}: HealthServiceDependencies): HealthService {
  return {
    async check() {
      try {
        await databaseProbe.ping();
        return { status: 'ok', database: 'up' };
      } catch (error) {
        logger.error('Database health check failed', error);
        return { status: 'degraded', database: 'down' };
      }
    },
  };
}
