import { and, desc, eq, sql } from 'drizzle-orm';
import {
  formatLongDate,
  invitationTitle,
  mainEvent,
  normalizeContent,
  rsvpSubmitSchema,
  visibleEvents,
  wishSubmitSchema,
  type InvitationContent,
  type PublicInvitation,
  type PublicMeta,
} from '@nimantran/shared';
import type { z } from 'zod';
import type { Db } from '../db/client.js';
import { guests, invitations, rsvps, visits, wishes, type GuestRow, type InvitationRow } from '../db/schema.js';
import { AppError } from '../http/errors.js';

const GUEST_CODE = /^[a-z0-9]{4,16}$/;

async function loadPublished(db: Db, slug: string): Promise<InvitationRow & { content: InvitationContent }> {
  const [row] = await db
    .select()
    .from(invitations)
    .where(and(eq(invitations.slug, slug.toLowerCase()), eq(invitations.status, 'published')))
    .limit(1);
  if (!row || !row.published) throw new AppError('NOT_FOUND', 'This invitation could not be found.');
  return { ...row, content: normalizeContent(row.published) };
}

async function findGuest(db: Db, invitationId: string, code: string | undefined | null): Promise<GuestRow | null> {
  if (!code || !GUEST_CODE.test(code)) return null;
  const [guest] = await db
    .select()
    .from(guests)
    .where(and(eq(guests.invitationId, invitationId), eq(guests.code, code.toLowerCase())))
    .limit(1);
  return guest ?? null;
}

/** Today's date in India as YYYY-MM-DD. */
function todayIst(): string {
  return new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 10);
}

function rsvpClosed(content: InvitationContent): boolean {
  return Boolean(content.rsvp.deadline) && todayIst() > content.rsvp.deadline;
}

export async function getPublicInvitation(db: Db, slug: string, code?: string | null): Promise<PublicInvitation> {
  const inv = await loadPublished(db, slug);
  const guest = await findGuest(db, inv.id, code);
  const events = visibleEvents(inv.content.events, guest?.eventIds ?? null, Boolean(guest));
  const content: InvitationContent = { ...inv.content, events };

  let rsvp: PublicInvitation['rsvp'] = null;
  if (guest) {
    const [row] = await db.select().from(rsvps).where(eq(rsvps.guestId, guest.id)).limit(1);
    if (row) {
      rsvp = {
        attending: row.attending,
        guestCount: row.guestCount,
        events: row.events ?? [],
        meal: row.meal,
        message: row.message,
        name: row.name,
        phone: row.phone,
      };
    }
  }

  const wishRows = content.sections.hidden.includes('wishes')
    ? []
    : await db
        .select({ id: wishes.id, name: wishes.name, message: wishes.message, createdAt: wishes.createdAt })
        .from(wishes)
        .where(and(eq(wishes.invitationId, inv.id), eq(wishes.approved, true)))
        .orderBy(desc(wishes.createdAt))
        .limit(60);

  return {
    slug: inv.slug,
    content,
    guest: guest
      ? {
          code: guest.code,
          name: (guest.lang === 'gu' && guest.local?.name) || guest.name,
          lang: guest.lang,
          maxGuests: guest.maxGuests,
          personalMessage: (guest.lang === 'gu' && guest.local?.message) || guest.personalMessage,
        }
      : null,
    rsvp,
    wishes: wishRows.map((w) => ({ ...w, createdAt: w.createdAt.toISOString() })),
    rsvpClosed: rsvpClosed(content),
  };
}

export async function getPublicMeta(db: Db, slug: string): Promise<PublicMeta> {
  const inv = await loadPublished(db, slug);
  const c = inv.content;
  const main = mainEvent(c, visibleEvents(c.events, null, false));
  const title = c.seo.title || `${invitationTitle(c)} · Wedding invitation`;
  const description =
    c.seo.description ||
    [main?.date ? formatLongDate(main.date) : '', main?.venueName ?? '', 'Tap to open your invitation'].filter(Boolean).join(' · ');
  const image = c.seo.image?.url || c.hero.image?.url || c.couple.bride.photo?.url || null;
  return { title, description, image, theme: c.theme };
}

export async function recordVisit(db: Db, slug: string, code: string | undefined, visitorId: string): Promise<void> {
  const inv = await loadPublished(db, slug);
  const guest = await findGuest(db, inv.id, code);
  await db.insert(visits).values({ invitationId: inv.id, guestId: guest?.id ?? null, visitorId: visitorId.slice(0, 64) });
  await db
    .update(invitations)
    .set({ viewCount: sql`${invitations.viewCount} + 1` })
    .where(eq(invitations.id, inv.id));
  if (guest) {
    await db
      .update(guests)
      .set({
        openCount: sql`${guests.openCount} + 1`,
        firstOpenedAt: sql`coalesce(${guests.firstOpenedAt}, now())`,
        lastOpenedAt: new Date(),
      })
      .where(eq(guests.id, guest.id));
  }
}

export async function submitRsvp(db: Db, slug: string, input: z.output<typeof rsvpSubmitSchema>) {
  if (input.website) return { ok: true }; // honeypot: pretend success
  const inv = await loadPublished(db, slug);
  if (rsvpClosed(inv.content)) throw new AppError('GONE', 'RSVPs for this invitation have closed. Please call the family directly.');
  const guest = await findGuest(db, inv.id, input.code);
  if (input.code && !guest) throw new AppError('NOT_FOUND', 'This personal link is no longer valid. Ask the family for a new one.');

  const allowed = new Set(visibleEvents(inv.content.events, guest?.eventIds ?? null, Boolean(guest)).map((e) => e.id));
  const max = guest?.maxGuests ?? inv.content.rsvp.maxGuests;
  const attending = input.attending;
  const guestCount = attending === 'no' ? 0 : Math.min(Math.max(input.guestCount, 1), max);
  const events = input.events
    .filter((e) => allowed.has(e.eventId))
    .map((e) => ({ eventId: e.eventId, attending: attending !== 'no' && e.attending, count: attending === 'no' || !e.attending ? 0 : Math.min(e.count || guestCount, max) }));

  const values = {
    invitationId: inv.id,
    guestId: guest?.id ?? null,
    name: input.name,
    phone: input.phone,
    attending,
    guestCount,
    events,
    meal: input.meal,
    message: input.message,
    updatedAt: new Date(),
  };

  if (guest) {
    await db
      .insert(rsvps)
      .values(values)
      .onConflictDoUpdate({ target: rsvps.guestId, targetWhere: sql`guest_id IS NOT NULL`, set: values });
  } else if (input.phone) {
    await db
      .insert(rsvps)
      .values(values)
      .onConflictDoUpdate({
        target: [rsvps.invitationId, rsvps.phone],
        targetWhere: sql`guest_id IS NULL AND phone <> ''`,
        set: values,
      });
  } else {
    await db.insert(rsvps).values(values);
  }
  return { ok: true, attending, guestCount };
}

export async function submitWish(db: Db, slug: string, input: z.output<typeof wishSubmitSchema>) {
  if (input.website) return { ok: true };
  const inv = await loadPublished(db, slug);
  if (inv.content.sections.hidden.includes('wishes')) throw new AppError('FORBIDDEN', 'Wishes are turned off for this invitation.');
  const guest = await findGuest(db, inv.id, input.code);
  const [row] = await db
    .insert(wishes)
    .values({ invitationId: inv.id, guestId: guest?.id ?? null, name: input.name, message: input.message })
    .returning();
  return { ok: true, wish: { id: row!.id, name: row!.name, message: row!.message, createdAt: row!.createdAt.toISOString() } };
}
