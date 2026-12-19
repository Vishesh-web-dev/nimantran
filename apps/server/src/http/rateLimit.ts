import type { Context, MiddlewareHandler } from 'hono';
import { sql } from 'drizzle-orm';
import type { Db } from '../db/client.js';
import { AppError } from './errors.js';

export function clientIp(c: Context): string {
  return (
    c.req.header('x-forwarded-for')?.split(',')[0]?.trim() ||
    c.req.header('x-real-ip') ||
    c.req.header('cf-connecting-ip') ||
    'unknown'
  );
}

/**
 * Fixed-window limiter backed by Postgres, so the limit holds across every
 * function isolate. Used only on the unauthenticated write endpoints (login,
 * RSVP, wishes) where a few extra milliseconds don't matter.
 */
export function rateLimit(db: Db, opts: { name: string; limit: number; windowSec: number; enabled: boolean }): MiddlewareHandler {
  return async (c, next) => {
    if (!opts.enabled) return next();
    const key = `${opts.name}:${clientIp(c)}`;
    const result = await db.execute<{ count: number }>(sql`
      INSERT INTO rate_limits (key, window_start, count)
      VALUES (${key}, now(), 1)
      ON CONFLICT (key) DO UPDATE SET
        count = CASE WHEN rate_limits.window_start < now() - make_interval(secs => ${opts.windowSec})
                     THEN 1 ELSE rate_limits.count + 1 END,
        window_start = CASE WHEN rate_limits.window_start < now() - make_interval(secs => ${opts.windowSec})
                     THEN now() ELSE rate_limits.window_start END
      RETURNING count
    `);
    const count = Number(result.rows[0]?.count ?? 0);
    if (count > opts.limit) throw new AppError('RATE_LIMITED', 'Too many attempts. Wait a minute and try again.');
    return next();
  };
}
