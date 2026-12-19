import { randomBytes } from 'node:crypto';
import { desc, eq, sql } from 'drizzle-orm';
import {
  blankContent,
  demoContent,
  mainEvent,
  normalizeContent,
  type InvitationContent,
  type InvitationDetail,
  type InvitationStats,
  type InvitationSummary,
  type ThemeId,
} from '@nimantran/shared';
import type { Db } from '../db/client.js';
import { invitations, type InvitationRow } from '../db/schema.js';
import { AppError, PG_UNIQUE_VIOLATION, pgCode } from '../http/errors.js';

const iso = (d: Date | null | undefined) => (d ? d.toISOString() : null);

function hasUnpublished(row: InvitationRow): boolean {
  return row.status !== 'published' || row.publishedVersion !== row.draftVersion;
}

export function toDetail(row: InvitationRow): InvitationDetail {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    status: row.status,
    draft: normalizeContent(row.draft),
    draftVersion: row.draftVersion,
    published: row.published ? normalizeContent(row.published) : null,
    hasUnpublishedChanges: hasUnpublished(row),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    publishedAt: iso(row.publishedAt),
  };
}

async function getRow(db: Db, id: string): Promise<InvitationRow> {
  const [row] = await db.select().from(invitations).where(eq(invitations.id, id)).limit(1);
  if (!row) throw new AppError('NOT_FOUND', 'That invitation no longer exists.');
  return row;
}

function slugTaken(err: unknown): never {
  if (pgCode(err) === PG_UNIQUE_VIOLATION) throw new AppError('CONFLICT', 'That web address is already used by another invitation.');
  throw err;
}

export async function listInvitations(db: Db): Promise<InvitationSummary[]> {
  const rows = await db.execute<{
    id: string;
    guests: number;
    opened: number;
    rsvp_yes: number;
    rsvp_no: number;
    headcount: number;
  }>(sql`
    SELECT i.id,
      (SELECT count(*)::int FROM guests g WHERE g.invitation_id = i.id) AS guests,
      (SELECT count(*)::int FROM guests g WHERE g.invitation_id = i.id AND g.first_opened_at IS NOT NULL) AS opened,
      (SELECT count(*)::int FROM rsvps r WHERE r.invitation_id = i.id AND r.attending = 'yes') AS rsvp_yes,
      (SELECT count(*)::int FROM rsvps r WHERE r.invitation_id = i.id AND r.attending = 'no') AS rsvp_no,
      (SELECT coalesce(sum(r.guest_count), 0)::int FROM rsvps r WHERE r.invitation_id = i.id AND r.attending = 'yes') AS headcount
    FROM invitations i
  `);
  const stats = new Map(rows.rows.map((r) => [r.id, r]));
  const list = await db.select().from(invitations).orderBy(desc(invitations.updatedAt));
  return list.map((row) => {
    const content = normalizeContent(row.draft);
    const s = stats.get(row.id);
    const main = mainEvent(content);
    return {
      id: row.id,
      slug: row.slug,
      title: row.title,
      theme: content.theme,
      status: row.status,
      hasUnpublishedChanges: hasUnpublished(row),
      coverUrl: content.hero.image?.url ?? content.couple.bride.photo?.url ?? null,
      mainDate: main?.date || null,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
      publishedAt: iso(row.publishedAt),
      stats: {
        views: row.viewCount,
        guests: Number(s?.guests ?? 0),
        opened: Number(s?.opened ?? 0),
        rsvpYes: Number(s?.rsvp_yes ?? 0),
        rsvpNo: Number(s?.rsvp_no ?? 0),
        headcount: Number(s?.headcount ?? 0),
      },
    };
  });
}

export async function createInvitation(
  db: Db,
  adminId: string,
  input: { title: string; slug: string; theme?: ThemeId; withSampleContent: boolean },
): Promise<InvitationDetail> {
  const theme = input.theme ?? 'haveli';
  const content = input.withSampleContent ? demoContent(theme) : blankContent(theme);
  try {
    const [row] = await db
      .insert(invitations)
      .values({ slug: input.slug, title: input.title, draft: content, draftVersion: 1, createdBy: adminId })
      .returning();
    return toDetail(row!);
  } catch (err) {
    return slugTaken(err);
  }
}

export async function getInvitation(db: Db, id: string): Promise<InvitationDetail> {
  return toDetail(await getRow(db, id));
}

export async function saveDraft(db: Db, id: string, raw: unknown, baseVersion?: number): Promise<InvitationDetail> {
  const content = normalizeContent(raw);
  const [row] = await db
    .update(invitations)
    .set({ draft: content, draftVersion: sql`${invitations.draftVersion} + 1`, updatedAt: new Date() })
    .where(
      baseVersion === undefined
        ? eq(invitations.id, id)
        : sql`${invitations.id} = ${id} AND ${invitations.draftVersion} = ${baseVersion}`,
    )
    .returning();
  if (!row) {
    await getRow(db, id); // 404 if it's gone
    throw new AppError('CONFLICT', 'This invitation was changed in another tab. Reload to get the latest version.');
  }
  return toDetail(row);
}

export async function updateMeta(db: Db, id: string, patch: { title?: string; slug?: string }): Promise<InvitationDetail> {
  if (!patch.title && !patch.slug) return getInvitation(db, id);
  try {
    const [row] = await db
      .update(invitations)
      .set({ ...patch, updatedAt: new Date() })
      .where(eq(invitations.id, id))
      .returning();
    if (!row) throw new AppError('NOT_FOUND', 'That invitation no longer exists.');
    return toDetail(row);
  } catch (err) {
    return slugTaken(err);
  }
}

export async function publish(db: Db, id: string): Promise<InvitationDetail> {
  const [row] = await db
    .update(invitations)
    .set({
      status: 'published',
      published: sql`${invitations.draft}`,
      publishedVersion: sql`${invitations.draftVersion}`,
      publishedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(invitations.id, id))
    .returning();
  if (!row) throw new AppError('NOT_FOUND', 'That invitation no longer exists.');
  return toDetail(row);
}

export async function unpublish(db: Db, id: string): Promise<InvitationDetail> {
  const [row] = await db
    .update(invitations)
    .set({ status: 'draft', updatedAt: new Date() })
    .where(eq(invitations.id, id))
    .returning();
  if (!row) throw new AppError('NOT_FOUND', 'That invitation no longer exists.');
  return toDetail(row);
}

export async function duplicateInvitation(db: Db, id: string, adminId: string): Promise<InvitationDetail> {
  const source = await getRow(db, id);
  const suffix = randomBytes(2).toString('hex');
  const slug = `${source.slug.slice(0, 50)}-copy-${suffix}`;
  const [row] = await db
    .insert(invitations)
    .values({ slug, title: `${source.title} (copy)`, draft: source.draft, draftVersion: 1, createdBy: adminId })
    .returning();
  return toDetail(row!);
}

export async function deleteInvitation(db: Db, id: string): Promise<void> {
  const res = await db.delete(invitations).where(eq(invitations.id, id)).returning({ id: invitations.id });
  if (!res.length) throw new AppError('NOT_FOUND', 'That invitation no longer exists.');
}

export async function getStats(db: Db, id: string): Promise<InvitationStats> {
  const row = await getRow(db, id);
  const content: InvitationContent = normalizeContent(row.published ?? row.draft);

  const [guestAgg] = (
    await db.execute<{ total: number; sent: number; opened: number; responded: number }>(sql`
      SELECT count(*)::int AS total,
        count(*) FILTER (WHERE g.sent_at IS NOT NULL)::int AS sent,
        count(*) FILTER (WHERE g.first_opened_at IS NOT NULL)::int AS opened,
        count(*) FILTER (WHERE EXISTS (SELECT 1 FROM rsvps r WHERE r.guest_id = g.id))::int AS responded
      FROM guests g WHERE g.invitation_id = ${id}
    `)
  ).rows;

  const [rsvpAgg] = (
    await db.execute<{ yes: number; no: number; maybe: number; headcount: number }>(sql`
      SELECT count(*) FILTER (WHERE attending = 'yes')::int AS yes,
        count(*) FILTER (WHERE attending = 'no')::int AS no,
        count(*) FILTER (WHERE attending = 'maybe')::int AS maybe,
        coalesce(sum(guest_count) FILTER (WHERE attending = 'yes'), 0)::int AS headcount
      FROM rsvps WHERE invitation_id = ${id}
    `)
  ).rows;

  const eventRows = (
    await db.execute<{ event_id: string; attending: number; declined: number; headcount: number }>(sql`
      SELECT e->>'eventId' AS event_id,
        count(*) FILTER (WHERE (e->>'attending')::boolean)::int AS attending,
        count(*) FILTER (WHERE NOT (e->>'attending')::boolean)::int AS declined,
        coalesce(sum((e->>'count')::int) FILTER (WHERE (e->>'attending')::boolean), 0)::int AS headcount
      FROM rsvps r, jsonb_array_elements(r.events) e
      WHERE r.invitation_id = ${id}
      GROUP BY 1
    `)
  ).rows;
  const byEvent = new Map(eventRows.map((r) => [r.event_id, r]));

  const [uniq] = (
    await db.execute<{ n: number }>(sql`
      SELECT count(DISTINCT coalesce(nullif(visitor_id, ''), id::text))::int AS n FROM visits WHERE invitation_id = ${id}
    `)
  ).rows;

  const daily = (
    await db.execute<{ day: string; views: number; rsvps: number }>(sql`
      WITH days AS (
        SELECT generate_series((now() AT TIME ZONE 'Asia/Kolkata')::date - 29, (now() AT TIME ZONE 'Asia/Kolkata')::date, '1 day')::date AS day
      )
      SELECT to_char(d.day, 'YYYY-MM-DD') AS day,
        (SELECT count(*)::int FROM visits v WHERE v.invitation_id = ${id} AND (v.created_at AT TIME ZONE 'Asia/Kolkata')::date = d.day) AS views,
        (SELECT count(*)::int FROM rsvps r WHERE r.invitation_id = ${id} AND (r.created_at AT TIME ZONE 'Asia/Kolkata')::date = d.day) AS rsvps
      FROM days d ORDER BY d.day
    `)
  ).rows;

  const recent = (
    await db.execute<{ type: 'rsvp' | 'wish' | 'open'; at: Date; name: string; detail: string }>(sql`
      (SELECT 'rsvp' AS type, updated_at AS at, name, attending || ' · ' || guest_count || ' guest(s)' AS detail
         FROM rsvps WHERE invitation_id = ${id} ORDER BY updated_at DESC LIMIT 8)
      UNION ALL
      (SELECT 'wish', created_at, name, left(message, 80) FROM wishes WHERE invitation_id = ${id} ORDER BY created_at DESC LIMIT 5)
      UNION ALL
      (SELECT 'open', last_opened_at, name, 'opened ' || open_count || ' time(s)' FROM guests
         WHERE invitation_id = ${id} AND last_opened_at IS NOT NULL ORDER BY last_opened_at DESC LIMIT 8)
      ORDER BY at DESC LIMIT 15
    `)
  ).rows;

  return {
    views: row.viewCount,
    uniqueVisitors: Number(uniq?.n ?? 0),
    guests: {
      total: Number(guestAgg?.total ?? 0),
      sent: Number(guestAgg?.sent ?? 0),
      opened: Number(guestAgg?.opened ?? 0),
      responded: Number(guestAgg?.responded ?? 0),
    },
    rsvp: {
      yes: Number(rsvpAgg?.yes ?? 0),
      no: Number(rsvpAgg?.no ?? 0),
      maybe: Number(rsvpAgg?.maybe ?? 0),
      headcount: Number(rsvpAgg?.headcount ?? 0),
    },
    events: content.events.map((e) => {
      const r = byEvent.get(e.id);
      return {
        eventId: e.id,
        name: e.name,
        attending: Number(r?.attending ?? 0),
        declined: Number(r?.declined ?? 0),
        headcount: Number(r?.headcount ?? 0),
      };
    }),
    daily: daily.map((d) => ({ day: d.day, views: Number(d.views), rsvps: Number(d.rsvps) })),
    recent: recent.map((r) => ({ type: r.type, at: new Date(r.at).toISOString(), name: r.name, detail: r.detail })),
  };
}
