import { randomUUID } from 'node:crypto';
import { and, desc, eq, isNull, or } from 'drizzle-orm';
import {
  ALLOWED_MEDIA_TYPES,
  MEDIA_LIMITS,
  completeMediaSchema,
  presignMediaSchema,
  type MediaItem,
  type PresignedUpload,
  type Wish,
} from '@nimantran/shared';
import type { z } from 'zod';
import type { Db } from '../db/client.js';
import { media, wishes, type MediaRow } from '../db/schema.js';
import { AppError } from '../http/errors.js';
import type { Storage } from '../storage/storage.js';

const EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
  'image/gif': 'gif',
  'image/svg+xml': 'svg',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/quicktime': 'mov',
  'audio/mpeg': 'mp3',
  'audio/mp3': 'mp3',
  'audio/mp4': 'm4a',
  'audio/aac': 'aac',
  'audio/ogg': 'ogg',
  'audio/wav': 'wav',
  'audio/x-m4a': 'm4a',
};

function toItem(row: MediaRow): MediaItem {
  return {
    id: row.id,
    invitationId: row.invitationId,
    kind: row.kind,
    url: row.url,
    filename: row.filename,
    contentType: row.contentType,
    size: row.size,
    width: row.width,
    height: row.height,
    duration: row.duration,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
  };
}

function mb(bytes: number) {
  return `${Math.round(bytes / 1024 / 1024)} MB`;
}

export async function presignUpload(
  db: Db,
  storage: Storage,
  adminId: string,
  input: z.output<typeof presignMediaSchema>,
): Promise<PresignedUpload> {
  const kind = ALLOWED_MEDIA_TYPES[input.contentType]!;
  const limit = MEDIA_LIMITS[kind];
  if (input.size > limit) throw new AppError('PAYLOAD_TOO_LARGE', `That ${kind} is ${mb(input.size)}. The limit is ${mb(limit)}.`);
  const id = randomUUID();
  // The key is derived from our own id, never from the user's file name.
  const key = `${input.invitationId ?? 'library'}/${id}.${EXT[input.contentType] ?? 'bin'}`;
  const [row] = await db
    .insert(media)
    .values({
      id,
      invitationId: input.invitationId,
      kind,
      objectKey: key,
      url: storage.publicUrl(key),
      filename: input.filename,
      contentType: input.contentType,
      size: input.size,
      createdBy: adminId,
    })
    .returning();
  const upload = await storage.presignPost(key, input.contentType, limit);
  return { media: toItem(row!), upload };
}

export async function completeUpload(
  db: Db,
  storage: Storage,
  mediaId: string,
  meta: z.output<typeof completeMediaSchema>,
): Promise<MediaItem> {
  const [row] = await db.select().from(media).where(eq(media.id, mediaId)).limit(1);
  if (!row) throw new AppError('NOT_FOUND', 'That upload no longer exists.');
  const size = await storage.head(row.objectKey);
  if (size == null) throw new AppError('BAD_REQUEST', 'The file did not finish uploading. Try again.');
  const [updated] = await db
    .update(media)
    .set({
      status: 'ready',
      size: size || row.size,
      width: meta.width ?? null,
      height: meta.height ?? null,
      duration: meta.duration ? Math.round(meta.duration) : null,
    })
    .where(eq(media.id, mediaId))
    .returning();
  return toItem(updated!);
}

export async function listMedia(db: Db, invitationId: string | null): Promise<MediaItem[]> {
  const where = invitationId
    ? and(eq(media.status, 'ready'), or(eq(media.invitationId, invitationId), isNull(media.invitationId)))
    : eq(media.status, 'ready');
  const rows = await db.select().from(media).where(where).orderBy(desc(media.createdAt)).limit(500);
  return rows.map(toItem);
}

export async function deleteMedia(db: Db, storage: Storage, mediaId: string): Promise<void> {
  const [row] = await db.delete(media).where(eq(media.id, mediaId)).returning();
  if (!row) throw new AppError('NOT_FOUND', 'That file no longer exists.');
  try {
    await storage.delete(row.objectKey);
  } catch (err) {
    // The row is gone; an orphaned object is harmless and can be swept later.
    console.warn('[media] delete failed', row.objectKey, err);
  }
}

/* ─────────────────────────── Wishes moderation ─────────────────────────── */

export async function listWishes(db: Db, invitationId: string): Promise<Wish[]> {
  const rows = await db.select().from(wishes).where(eq(wishes.invitationId, invitationId)).orderBy(desc(wishes.createdAt));
  return rows.map((w) => ({ id: w.id, name: w.name, message: w.message, approved: w.approved, createdAt: w.createdAt.toISOString() }));
}

export async function setWishApproved(db: Db, invitationId: string, wishId: string, approved: boolean): Promise<void> {
  const res = await db
    .update(wishes)
    .set({ approved })
    .where(and(eq(wishes.id, wishId), eq(wishes.invitationId, invitationId)))
    .returning({ id: wishes.id });
  if (!res.length) throw new AppError('NOT_FOUND', 'That wish no longer exists.');
}

export async function deleteWish(db: Db, invitationId: string, wishId: string): Promise<void> {
  const res = await db
    .delete(wishes)
    .where(and(eq(wishes.id, wishId), eq(wishes.invitationId, invitationId)))
    .returning({ id: wishes.id });
  if (!res.length) throw new AppError('NOT_FOUND', 'That wish no longer exists.');
}
