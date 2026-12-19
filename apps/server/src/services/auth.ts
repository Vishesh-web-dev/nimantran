import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { and, eq, gt, lt } from 'drizzle-orm';
import type { Db } from '../db/client.js';
import { admins, sessions, type Admin } from '../db/schema.js';

const scryptAsync = promisify(scrypt) as (pw: string, salt: Buffer, len: number, opts: object) => Promise<Buffer>;

/**
 * Admin accounts: scrypt password hashes and opaque bearer tokens. Only a
 * SHA-256 of each token is stored, so a database leak leaks no live session.
 * Tokens travel in the Authorization header (the admin and API live on
 * different sites, so cookies would be third-party and get blocked).
 */

const N = 16384;
const R = 8;
const P = 1;
const KEYLEN = 64;
const SESSION_DAYS = 30;
const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await scryptAsync(password, salt, KEYLEN, { N, r: R, p: P, maxmem: 64 * 1024 * 1024 });
  return ['scrypt', N, R, P, salt.toString('base64'), hash.toString('base64')].join('$');
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [algo, n, r, p, saltB64, hashB64] = stored.split('$');
  if (algo !== 'scrypt' || !saltB64 || !hashB64) return false;
  const expected = Buffer.from(hashB64, 'base64');
  const actual = await scryptAsync(password, Buffer.from(saltB64, 'base64'), expected.length, {
    N: Number(n),
    r: Number(r),
    p: Number(p),
    maxmem: 64 * 1024 * 1024,
  });
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export async function createSession(db: Db, adminId: string): Promise<string> {
  const token = randomBytes(32).toString('base64url');
  await db.insert(sessions).values({
    tokenHash: hashToken(token),
    adminId,
    expiresAt: new Date(Date.now() + SESSION_DAYS * 86_400_000),
  });
  // Opportunistic cleanup of this admin's expired sessions.
  await db.delete(sessions).where(and(eq(sessions.adminId, adminId), lt(sessions.expiresAt, new Date())));
  return token;
}

export async function authenticate(db: Db, token: string | null): Promise<Admin | null> {
  if (!token || !TOKEN_PATTERN.test(token)) return null;
  const rows = await db
    .select({ admin: admins })
    .from(sessions)
    .innerJoin(admins, eq(admins.id, sessions.adminId))
    .where(and(eq(sessions.tokenHash, hashToken(token)), gt(sessions.expiresAt, new Date())))
    .limit(1);
  return rows[0]?.admin ?? null;
}

export async function revokeSession(db: Db, token: string): Promise<void> {
  await db.delete(sessions).where(eq(sessions.tokenHash, hashToken(token)));
}

export function bearerToken(header: string | null | undefined): string | null {
  if (!header) return null;
  const match = /^Bearer\s+(\S+)$/i.exec(header);
  return match?.[1] ?? null;
}

export async function login(db: Db, email: string, password: string): Promise<Admin | null> {
  const [admin] = await db.select().from(admins).where(eq(admins.email, email.toLowerCase())).limit(1);
  if (!admin) {
    // Spend the same time as a real check so emails can't be probed by timing.
    await hashPassword(password);
    return null;
  }
  return (await verifyPassword(password, admin.passwordHash)) ? admin : null;
}

export async function upsertAdmin(db: Db, email: string, password: string, name = ''): Promise<Admin> {
  const passwordHash = await hashPassword(password);
  const [row] = await db
    .insert(admins)
    .values({ email: email.toLowerCase(), passwordHash, name })
    .onConflictDoUpdate({ target: admins.email, set: { passwordHash, ...(name ? { name } : {}) } })
    .returning();
  if (!row) throw new Error('Failed to save admin');
  return row;
}
