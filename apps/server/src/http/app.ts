import { Hono, type Context, type MiddlewareHandler } from 'hono';
import { bodyLimit } from 'hono/body-limit';
import { cors } from 'hono/cors';
import { HTTPException } from 'hono/http-exception';
import { sql } from 'drizzle-orm';
import { z } from 'zod';
import {
  changePasswordSchema,
  completeMediaSchema,
  createInvitationSchema,
  firstIssueMessage,
  guestImportSchema,
  guestInputSchema,
  loginSchema,
  presignMediaSchema,
  rsvpSubmitSchema,
  saveDraftSchema,
  translateRequestSchema,
  updateInvitationSchema,
  wishSubmitSchema,
  type TranslateResponse,
  type ApiErrorBody,
  type LoginResponse,
} from '@nimantran/shared';
import type { ServerConfig } from '../config.js';
import type { Db } from '../db/client.js';
import { admins, type Admin } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { authenticate, bearerToken, createSession, hashPassword, login, revokeSession, verifyPassword } from '../services/auth.js';
import {
  createGuest,
  deleteGuest,
  deleteRsvp,
  importGuests,
  listGuests,
  listRsvps,
  markSent,
  regenerateCode,
  updateGuest,
} from '../services/guests.js';
import { translateTexts } from '../services/translate.js';
import {
  createInvitation,
  deleteInvitation,
  duplicateInvitation,
  getInvitation,
  getStats,
  listInvitations,
  publish,
  saveDraft,
  unpublish,
  updateMeta,
} from '../services/invitations.js';
import {
  completeUpload,
  deleteMedia,
  deleteWish,
  listMedia,
  listWishes,
  presignUpload,
  setWishApproved,
} from '../services/media.js';
import { getPublicInvitation, getPublicMeta, recordVisit, submitRsvp, submitWish } from '../services/public.js';
import { LocalStorage, type Storage } from '../storage/storage.js';
import { AppError } from './errors.js';
import { rateLimit } from './rateLimit.js';

type AppEnv = { Variables: { admin: Admin; token: string } };

export interface AppDeps {
  db: Db;
  config: ServerConfig;
  storage: Storage;
}

/** Exact origins, or "https://*.vercel.app" style wildcards for preview deployments. */
export function isAllowedOrigin(origin: string, allowed: readonly string[]): boolean {
  return allowed.some((entry) => {
    if (entry === '*' || entry === origin) return true;
    const wildcard = /^(https?:\/\/)\*\.(.+)$/.exec(entry);
    if (!wildcard) return false;
    const [, scheme, suffix] = wildcard;
    return origin.startsWith(scheme!) && origin.endsWith(`.${suffix}`) && !origin.slice(scheme!.length).includes('/');
  });
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SLUG = /^[a-z0-9-]{1,60}$/;

function uuidParam(c: Context, name: string): string {
  const value = c.req.param(name) ?? '';
  if (!UUID.test(value)) throw new AppError('NOT_FOUND', 'Not found');
  return value;
}

function slugParam(c: Context): string {
  const value = (c.req.param('slug') ?? '').toLowerCase();
  if (!SLUG.test(value)) throw new AppError('NOT_FOUND', 'This invitation could not be found.');
  return value;
}

async function parseBody<S extends z.ZodType>(c: Context, schema: S): Promise<z.output<S>> {
  let raw: unknown;
  try {
    raw = await c.req.json();
  } catch {
    throw new AppError('BAD_REQUEST', 'Request body must be JSON.');
  }
  const result = schema.safeParse(raw);
  if (!result.success) throw new AppError('BAD_REQUEST', firstIssueMessage(result.error));
  return result.data;
}

function errorResponse(err: Error, c: Context) {
  if (err instanceof AppError) {
    const body: ApiErrorBody = { error: { code: err.code, message: err.message } };
    return c.json(body, err.status as 400);
  }
  if (err instanceof HTTPException && err.status === 413) {
    return c.json({ error: { code: 'PAYLOAD_TOO_LARGE', message: 'That request is too large.' } }, 413);
  }
  console.error('[http] unhandled error', err);
  const body: ApiErrorBody = { error: { code: 'INTERNAL', message: 'Something went wrong on our side. Try again in a moment.' } };
  return c.json(body, 500);
}

const toAdminUser = (a: Admin) => ({ id: a.id, email: a.email, name: a.name });

export function createApp({ db, config, storage }: AppDeps) {
  const app = new Hono<AppEnv>();
  app.onError(errorResponse);
  app.notFound((c) => c.json({ error: { code: 'NOT_FOUND', message: 'Not found' } }, 404));

  app.get('/', (c) => c.json({ name: 'nimantran', ok: true }));
  app.get('/health', async (c) => {
    await db.execute(sql`SELECT 1`);
    return c.json({ ok: true, storage: storage.driver });
  });

  /* ── Local-disk media (development only) ─────────────────────────────── */
  if (storage instanceof LocalStorage) {
    app.use('/dev-storage/*', cors({ origin: (o) => o || '*', allowMethods: ['GET', 'POST'] }));
    app.post('/dev-storage/upload', async (c) => {
      const form = await c.req.formData();
      const fields: Record<string, string> = {};
      let file: File | null = null;
      for (const [k, v] of form.entries()) {
        if (typeof v === 'string') fields[k] = v;
        else if (k === 'file') file = v as File;
      }
      const grant = storage.verify(fields);
      if (!grant || !file) return c.text('Forbidden', 403);
      if (file.size > grant.maxBytes) return c.text('EntityTooLarge', 400);
      await storage.write(grant.key, new Uint8Array(await file.arrayBuffer()), grant.contentType);
      return c.body(null, 204);
    });
    app.get('/dev-storage/files/*', async (c) => {
      const key = decodeURIComponent(c.req.path.replace(/^\/dev-storage\/files\//, ''));
      const obj = await storage.read(key);
      if (!obj) return c.text('Not found', 404);
      return c.body(new Uint8Array(obj.data), 200, { 'Content-Type': obj.contentType, 'Cache-Control': 'public, max-age=3600' });
    });
  }

  const api = new Hono<AppEnv>();
  api.onError(errorResponse);
  api.use(
    '*',
    cors({
      origin: (origin) => (origin && isAllowedOrigin(origin, config.allowedOrigins) ? origin : null),
      allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowHeaders: ['Authorization', 'Content-Type'],
      maxAge: 600,
    }),
  );
  api.use('*', bodyLimit({ maxSize: 1024 * 1024 }));

  const limit = (name: string, max: number, windowSec = 60) =>
    rateLimit(db, { name, limit: max, windowSec, enabled: config.rateLimit });

  /* ── Public (guests) ─────────────────────────────────────────────────── */

  api.get('/public/invitations/:slug', async (c) => {
    const data = await getPublicInvitation(db, slugParam(c), c.req.query('code'));
    c.header('Cache-Control', 'no-store');
    return c.json(data);
  });

  api.get('/public/invitations/:slug/meta', async (c) => {
    c.header('Cache-Control', 'public, max-age=300');
    return c.json(await getPublicMeta(db, slugParam(c)));
  });

  api.post('/public/invitations/:slug/visit', async (c) => {
    const body = await parseBody(c, z.object({ code: z.string().max(32).optional(), visitorId: z.string().max(64).default('') }));
    await recordVisit(db, slugParam(c), body.code, body.visitorId);
    return c.json({ ok: true });
  });

  api.post('/public/invitations/:slug/rsvp', limit('rsvp', 20), async (c) => {
    return c.json(await submitRsvp(db, slugParam(c), await parseBody(c, rsvpSubmitSchema)));
  });

  api.post('/public/invitations/:slug/wishes', limit('wish', 10), async (c) => {
    return c.json(await submitWish(db, slugParam(c), await parseBody(c, wishSubmitSchema)), 201);
  });

  /* ── Auth ─────────────────────────────────────────────────────────────── */

  api.post('/auth/login', limit('login', 10), async (c) => {
    const { email, password } = await parseBody(c, loginSchema);
    const admin = await login(db, email, password);
    if (!admin) throw new AppError('UNAUTHORIZED', 'That email and password don’t match.');
    const body: LoginResponse = { token: await createSession(db, admin.id), admin: toAdminUser(admin) };
    return c.json(body);
  });

  const requireAdmin: MiddlewareHandler<AppEnv> = async (c, next) => {
    const token = bearerToken(c.req.header('authorization'));
    const admin = await authenticate(db, token);
    if (!admin || !token) throw new AppError('UNAUTHORIZED', 'Your session has ended. Sign in again.');
    c.set('admin', admin);
    c.set('token', token);
    await next();
  };

  api.post('/auth/logout', requireAdmin, async (c) => {
    await revokeSession(db, c.get('token'));
    return c.json({ ok: true });
  });

  api.get('/auth/me', requireAdmin, (c) => c.json(toAdminUser(c.get('admin'))));

  api.post('/auth/password', requireAdmin, async (c) => {
    const { currentPassword, newPassword } = await parseBody(c, changePasswordSchema);
    const admin = c.get('admin');
    if (!(await verifyPassword(currentPassword, admin.passwordHash))) {
      throw new AppError('BAD_REQUEST', 'Your current password is not right.');
    }
    await db.update(admins).set({ passwordHash: await hashPassword(newPassword) }).where(eq(admins.id, admin.id));
    return c.json({ ok: true });
  });

  /* ── Admin: invitations ───────────────────────────────────────────────── */

  const admin = new Hono<AppEnv>();
  admin.onError(errorResponse);
  admin.use('*', requireAdmin);

  admin.get('/invitations', async (c) => c.json(await listInvitations(db)));
  admin.post('/invitations', async (c) => {
    const input = await parseBody(c, createInvitationSchema);
    return c.json(await createInvitation(db, c.get('admin').id, input), 201);
  });
  admin.get('/invitations/:id', async (c) => c.json(await getInvitation(db, uuidParam(c, 'id'))));
  admin.patch('/invitations/:id', async (c) => {
    return c.json(await updateMeta(db, uuidParam(c, 'id'), await parseBody(c, updateInvitationSchema)));
  });
  admin.delete('/invitations/:id', async (c) => {
    await deleteInvitation(db, uuidParam(c, 'id'));
    return c.json({ ok: true });
  });
  admin.put('/invitations/:id/draft', async (c) => {
    const { content, baseVersion } = await parseBody(c, saveDraftSchema);
    return c.json(await saveDraft(db, uuidParam(c, 'id'), content, baseVersion));
  });
  admin.post('/invitations/:id/publish', async (c) => c.json(await publish(db, uuidParam(c, 'id'))));
  admin.post('/invitations/:id/unpublish', async (c) => c.json(await unpublish(db, uuidParam(c, 'id'))));
  admin.post('/invitations/:id/duplicate', async (c) =>
    c.json(await duplicateInvitation(db, uuidParam(c, 'id'), c.get('admin').id), 201),
  );
  admin.get('/invitations/:id/stats', async (c) => c.json(await getStats(db, uuidParam(c, 'id'))));

  /* ── Admin: translation ───────────────────────────────────────────────── */

  admin.post('/translate', async (c) => {
    const { texts } = await parseBody(c, translateRequestSchema);
    return c.json({ texts: await translateTexts(texts) } satisfies TranslateResponse);
  });

  /* ── Admin: guests ────────────────────────────────────────────────────── */

  admin.get('/invitations/:id/guests', async (c) => c.json(await listGuests(db, uuidParam(c, 'id'))));
  admin.post('/invitations/:id/guests', async (c) => {
    return c.json(await createGuest(db, uuidParam(c, 'id'), await parseBody(c, guestInputSchema)), 201);
  });
  admin.post('/invitations/:id/guests/import', async (c) => {
    const { guests } = await parseBody(c, guestImportSchema);
    return c.json(await importGuests(db, uuidParam(c, 'id'), guests), 201);
  });
  admin.put('/guests/:gid', async (c) => {
    return c.json(await updateGuest(db, uuidParam(c, 'gid'), await parseBody(c, guestInputSchema.partial())));
  });
  admin.delete('/guests/:gid', async (c) => {
    await deleteGuest(db, uuidParam(c, 'gid'));
    return c.json({ ok: true });
  });
  admin.post('/guests/:gid/sent', async (c) => {
    const { sent } = await parseBody(c, z.object({ sent: z.boolean().default(true) }));
    return c.json(await markSent(db, uuidParam(c, 'gid'), sent));
  });
  admin.post('/guests/:gid/regenerate', async (c) => c.json(await regenerateCode(db, uuidParam(c, 'gid'))));

  /* ── Admin: RSVPs & wishes ────────────────────────────────────────────── */

  admin.get('/invitations/:id/rsvps', async (c) => c.json(await listRsvps(db, uuidParam(c, 'id'))));
  admin.delete('/invitations/:id/rsvps/:rid', async (c) => {
    await deleteRsvp(db, uuidParam(c, 'id'), uuidParam(c, 'rid'));
    return c.json({ ok: true });
  });
  admin.get('/invitations/:id/wishes', async (c) => c.json(await listWishes(db, uuidParam(c, 'id'))));
  admin.patch('/invitations/:id/wishes/:wid', async (c) => {
    const { approved } = await parseBody(c, z.object({ approved: z.boolean() }));
    await setWishApproved(db, uuidParam(c, 'id'), uuidParam(c, 'wid'), approved);
    return c.json({ ok: true });
  });
  admin.delete('/invitations/:id/wishes/:wid', async (c) => {
    await deleteWish(db, uuidParam(c, 'id'), uuidParam(c, 'wid'));
    return c.json({ ok: true });
  });

  /* ── Admin: media library ─────────────────────────────────────────────── */

  admin.get('/media', async (c) => {
    const inv = c.req.query('invitationId');
    return c.json(await listMedia(db, inv && UUID.test(inv) ? inv : null));
  });
  admin.post('/media/presign', async (c) => {
    return c.json(await presignUpload(db, storage, c.get('admin').id, await parseBody(c, presignMediaSchema)), 201);
  });
  admin.post('/media/:mid/complete', async (c) => {
    return c.json(await completeUpload(db, storage, uuidParam(c, 'mid'), await parseBody(c, completeMediaSchema)));
  });
  admin.delete('/media/:mid', async (c) => {
    await deleteMedia(db, storage, uuidParam(c, 'mid'));
    return c.json({ ok: true });
  });

  api.route('/admin', admin);
  app.route('/api', api);
  return app;
}
