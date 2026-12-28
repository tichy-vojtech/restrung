import { describe, expect, it, vi } from 'vitest';
import { createHealthService } from './health';

describe('health service', () => {
  it('reports ok when the database answers', async () => {
    const logger = { error: vi.fn() };
    const service = createHealthService({
      databaseProbe: { ping: async () => {} },
      logger,
    });

    await expect(service.check()).resolves.toEqual({ status: 'ok', database: 'up' });
    expect(logger.error).not.toHaveBeenCalled();
  });

  it('reports degraded and logs the cause when the database does not answer', async () => {
    const failure = new Error('connection refused');
    const logger = { error: vi.fn() };
    const service = createHealthService({
      databaseProbe: {
        ping: async () => {
          throw failure;
        },
      },
      logger,
    });

    await expect(service.check()).resolves.toEqual({ status: 'degraded', database: 'down' });
    expect(logger.error).toHaveBeenCalledWith('Database health check failed', failure);
  });
});
