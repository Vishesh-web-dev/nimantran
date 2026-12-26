import { randomInt } from 'node:crypto';
import { and, asc, eq, sql } from 'drizzle-orm';
import { guestInputSchema, type Guest, type Rsvp } from '@nimantran/shared';
import type { z } from 'zod';
import type { Db } from '../db/client.js';
import { guests, invitations, rsvps, type GuestLocal, type GuestRow, type RsvpRow } from '../db/schema.js';
import { AppError, PG_UNIQUE_VIOLATION, pgCode } from '../http/errors.js';
import { translateTexts } from './translate.js';

type GuestInput = z.output<typeof guestInputSchema>;
type GuestFields = Omit<GuestInput, 'nameLocal' | 'messageLocal'>;

/* ── Gujarati name and message ─────────────────────────────────────────────
   Typed by hand → kept as written. Left empty → translated from the English,
   and translated again whenever that English changes. */

type LocalJob = { local: GuestLocal; needs: Array<{ key: 'name' | 'message'; text: string }> };

function planLocal(prev: GuestLocal, g: Pick<GuestInput, 'lang' | 'name' | 'personalMessage' | 'nameLocal' | 'messageLocal'>): LocalJob {
  const local: GuestLocal = { ...prev };
  const needs: LocalJob['needs'] = [];
  const field = (key: 'name' | 'message', english: string, written: string | undefined) => {
    const srcKey = key === 'name' ? 'nameSrc' : 'messageSrc';
    if (written) {
      local[key] = written;
      delete local[srcKey];
      return;
    }
    if (written === '') {
      delete local[key];
      delete local[srcKey];
    }
    const handWritten = Boolean(local[key]) && local[srcKey] === undefined;
    if (handWritten) return;
    if (!english.trim() || !/[A-Za-z]/.test(english)) {
      delete local[key];
      delete local[srcKey];
      return;
    }
    if (g.lang === 'gu' && local[srcKey] !== english) needs.push({ key, text: english });
  };
  field('name', g.name, g.nameLocal);
  field('message', g.personalMessage, g.messageLocal);
  return { local, needs };
}

/** Runs the translations for many guests in one go. A failure leaves the English in place. */
async function fillLocals(jobs: LocalJob[]): Promise<void> {
  const flat = jobs.flatMap((j) => j.needs.map((n) => ({ job: j, ...n })));
  if (!flat.length) return;
  try {
    const out = await translateTexts(flat.map((f) => f.text));
    flat.forEach((f, i) => {
      if (!out[i]) return;
      f.job.local[f.key] = out[i];
      f.job.local[f.key === 'name' ? 'nameSrc' : 'messageSrc'] = f.text;
    });
  } catch (err) {
    console.warn('[guests] translation skipped:', err instanceof Error ? err.message : err);
  }
}

function fieldsOf(input: GuestInput): GuestFields {
  const { nameLocal: _n, messageLocal: _m, ...rest } = input;
  return rest;
}

/** Unambiguous alphabet (no 0/o/1/l/i) so codes survive being read aloud. */
const ALPHABET = '23456789abcdefghjkmnpqrstuvwxyz';
export function newGuestCode(length = 6): string {
  let out = '';
  for (let i = 0; i < length; i++) out += ALPHABET[randomInt(ALPHABET.length)];
  return out;
}

const iso = (d: Date | null) => (d ? d.toISOString() : null);

function toGuest(row: GuestRow, rsvp?: Pick<RsvpRow, 'attending' | 'guestCount' | 'updatedAt'> | null): Guest {
  return {
    id: row.id,
    invitationId: row.invitationId,
    code: row.code,
    name: row.name,
    phone: row.phone,
    email: row.email,
    side: row.side,
    group: row.group,
    maxGuests: row.maxGuests,
    eventIds: row.eventIds ?? null,
    personalMessage: row.personalMessage,
    notes: row.notes,
    lang: row.lang,
    nameLocal: row.local?.name ?? '',
    messageLocal: row.local?.message ?? '',
    sentAt: iso(row.sentAt),
    firstOpenedAt: iso(row.firstOpenedAt),
    lastOpenedAt: iso(row.lastOpenedAt),
    openCount: row.openCount,
    createdAt: row.createdAt.toISOString(),
    rsvp: rsvp ? { attending: rsvp.attending, guestCount: rsvp.guestCount, updatedAt: rsvp.updatedAt.toISOString() } : null,
  };
}

async function assertInvitation(db: Db, invitationId: string): Promise<void> {
  const [row] = await db.select({ id: invitations.id }).from(invitations).where(eq(invitations.id, invitationId)).limit(1);
  if (!row) throw new AppError('NOT_FOUND', 'That invitation no longer exists.');
}

export async function listGuests(db: Db, invitationId: string): Promise<Guest[]> {
  await assertInvitation(db, invitationId);
  const rows = await db
    .select({ guest: guests, rsvp: { attending: rsvps.attending, guestCount: rsvps.guestCount, updatedAt: rsvps.updatedAt } })
    .from(guests)
    .leftJoin(rsvps, eq(rsvps.guestId, guests.id))
    .where(eq(guests.invitationId, invitationId))
    .orderBy(asc(guests.createdAt));
  return rows.map((r) => toGuest(r.guest, r.rsvp?.attending ? r.rsvp : null));
}

async function insertWithCode(db: Db, invitationId: string, input: GuestFields, local: GuestLocal): Promise<GuestRow> {
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const [row] = await db
        .insert(guests)
        .values({ ...input, local, invitationId, code: newGuestCode() })
        .returning();
      return row!;
    } catch (err) {
      if (pgCode(err) !== PG_UNIQUE_VIOLATION) throw err;
    }
  }
  throw new Error('Could not generate a unique guest code');
}

export async function createGuest(db: Db, invitationId: string, input: GuestInput): Promise<Guest> {
  await assertInvitation(db, invitationId);
  const job = planLocal({}, input);
  await fillLocals([job]);
  return toGuest(await insertWithCode(db, invitationId, fieldsOf(input), job.local));
}

export async function importGuests(db: Db, invitationId: string, list: GuestInput[]): Promise<Guest[]> {
  await assertInvitation(db, invitationId);
  const jobs = list.map((input) => planLocal({}, input));
  await fillLocals(jobs);
  const created: Guest[] = [];
  for (const [i, input] of list.entries()) created.push(toGuest(await insertWithCode(db, invitationId, fieldsOf(input), jobs[i]!.local)));
  return created;
}

export async function updateGuest(db: Db, guestId: string, input: Partial<GuestInput>): Promise<Guest> {
  const [current] = await db.select().from(guests).where(eq(guests.id, guestId)).limit(1);
  if (!current) throw new AppError('NOT_FOUND', 'That guest no longer exists.');
  const job = planLocal(current.local ?? {}, {
    lang: input.lang ?? current.lang,
    name: input.name ?? current.name,
    personalMessage: input.personalMessage ?? current.personalMessage,
    nameLocal: input.nameLocal,
    messageLocal: input.messageLocal,
  });
  await fillLocals([job]);
  const { nameLocal: _n, messageLocal: _m, ...fields } = input;
  const [row] = await db
    .update(guests)
    .set({ ...fields, local: job.local, updatedAt: new Date() })
    .where(eq(guests.id, guestId))
    .returning();
  if (!row) throw new AppError('NOT_FOUND', 'That guest no longer exists.');
  const [rsvp] = await db.select().from(rsvps).where(eq(rsvps.guestId, guestId)).limit(1);
  return toGuest(row, rsvp ?? null);
}

export async function deleteGuest(db: Db, guestId: string): Promise<void> {
  const res = await db.delete(guests).where(eq(guests.id, guestId)).returning({ id: guests.id });
  if (!res.length) throw new AppError('NOT_FOUND', 'That guest no longer exists.');
}

export async function markSent(db: Db, guestId: string, sent: boolean): Promise<Guest> {
  const [row] = await db
    .update(guests)
    .set({ sentAt: sent ? sql`coalesce(${guests.sentAt}, now())` : null, updatedAt: new Date() })
    .where(eq(guests.id, guestId))
    .returning();
  if (!row) throw new AppError('NOT_FOUND', 'That guest no longer exists.');
  const [rsvp] = await db.select().from(rsvps).where(eq(rsvps.guestId, guestId)).limit(1);
  return toGuest(row, rsvp ?? null);
}

/** Changes the personal link (e.g. it was forwarded to the wrong person). */
export async function regenerateCode(db: Db, guestId: string): Promise<Guest> {
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const [row] = await db
        .update(guests)
        .set({ code: newGuestCode(), updatedAt: new Date() })
        .where(eq(guests.id, guestId))
        .returning();
      if (!row) throw new AppError('NOT_FOUND', 'That guest no longer exists.');
      return toGuest(row);
    } catch (err) {
      if (pgCode(err) !== PG_UNIQUE_VIOLATION) throw err;
    }
  }
  throw new Error('Could not generate a unique guest code');
}

/* ─────────────────────────── RSVPs (admin side) ─────────────────────────── */

export async function listRsvps(db: Db, invitationId: string): Promise<Rsvp[]> {
  await assertInvitation(db, invitationId);
  const rows = await db
    .select({ rsvp: rsvps, guestName: guests.name })
    .from(rsvps)
    .leftJoin(guests, eq(guests.id, rsvps.guestId))
    .where(eq(rsvps.invitationId, invitationId))
    .orderBy(sql`${rsvps.updatedAt} DESC`);
  return rows.map(({ rsvp, guestName }) => ({
    id: rsvp.id,
    invitationId: rsvp.invitationId,
    guestId: rsvp.guestId,
    guestName: guestName ?? null,
    name: rsvp.name,
    phone: rsvp.phone,
    attending: rsvp.attending,
    guestCount: rsvp.guestCount,
    events: rsvp.events ?? [],
    meal: rsvp.meal,
    message: rsvp.message,
    createdAt: rsvp.createdAt.toISOString(),
    updatedAt: rsvp.updatedAt.toISOString(),
  }));
}

export async function deleteRsvp(db: Db, invitationId: string, rsvpId: string): Promise<void> {
  const res = await db
    .delete(rsvps)
    .where(and(eq(rsvps.id, rsvpId), eq(rsvps.invitationId, invitationId)))
    .returning({ id: rsvps.id });
  if (!res.length) throw new AppError('NOT_FOUND', 'That response no longer exists.');
}
