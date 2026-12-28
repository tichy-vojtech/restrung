import { describe, expect, it } from 'vitest';
import { parseEnv } from './env';

describe('parseEnv', () => {
  it('returns the validated configuration', () => {
    const env = parseEnv({ DATABASE_URL: 'postgres://user:secret@localhost:5432/restrung' });

    expect(env.DATABASE_URL).toBe('postgres://user:secret@localhost:5432/restrung');
  });

  it('names the missing variable', () => {
    expect(() => parseEnv({})).toThrow(/DATABASE_URL/);
  });

  it('rejects a URL that does not point to PostgreSQL', () => {
    expect(() => parseEnv({ DATABASE_URL: 'https://example.com' })).toThrow(/DATABASE_URL/);
  });
});
