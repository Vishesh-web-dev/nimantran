/**
 * Seeds one published demo invitation per template, with a few guests, RSVPs
 * and wishes, so the admin has something real to look at. Safe to re-run:
 * existing demo slugs are skipped. With --refresh, their content is replaced
 * with the current sample content instead (guests, RSVPs and wishes stay).
 */
import { eq, sql } from 'drizzle-orm';
import { THEME_LIST, demoContent, invitationTitle } from '@nimantran/shared';
import { loadEnv } from '../src/env.js';
import { createDatabase } from '../src/db/client.js';
import { guests, invitations, rsvps, wishes } from '../src/db/schema.js';
import { newGuestCode } from '../src/services/guests.js';

loadEnv();
const url = process.env.DATABASE_URL;
if (!url) {
  console.error('DATABASE_URL is not set.');
  process.exit(1);
}
const { db, pool } = createDatabase(url, 1);
const refresh = process.argv.includes('--refresh');

try {
  for (const theme of THEME_LIST) {
    const content = demoContent(theme.id);
    const slug = `demo-${theme.id}`;
    const [existing] = await db.select({ id: invitations.id }).from(invitations).where(eq(invitations.slug, slug));
    if (existing) {
      if (refresh) {
        await db
          .update(invitations)
          .set({
            draft: content,
            draftVersion: sql`${invitations.draftVersion} + 1`,
            published: content,
            publishedVersion: sql`${invitations.publishedVersion} + 1`,
            updatedAt: new Date(),
          })
          .where(eq(invitations.id, existing.id));
        console.log(`refreshed ${slug}`);
      } else {
        console.log(`skip ${slug} (exists; --refresh replaces its content)`);
      }
      continue;
    }
    const [inv] = await db
      .insert(invitations)
      .values({
        slug,
        title: `${invitationTitle(content)} (${theme.name} demo)`,
        draft: content,
        draftVersion: 1,
        published: content,
        publishedVersion: 1,
        status: 'published',
        publishedAt: new Date(),
      })
      .returning();
    const privateIds = content.events.map((e) => e.id);
    const people = [
      { name: 'Sharma Family', phone: '+91 98765 43210', side: 'groom' as const, maxGuests: 4, eventIds: null },
      { name: 'Neha & Rohit', phone: '+91 99887 76655', side: 'bride' as const, maxGuests: 2, eventIds: privateIds },
      { name: 'Verma Parivar', phone: '+91 90000 12345', side: 'both' as const, maxGuests: 5, eventIds: null },
    ];
    const created = [];
    for (const p of people) {
      const [g] = await db.insert(guests).values({ ...p, invitationId: inv!.id, code: newGuestCode() }).returning();
      created.push(g!);
    }
    const first = content.events[0];
    await db.insert(rsvps).values({
      invitationId: inv!.id,
      guestId: created[0]!.id,
      name: 'Anil Sharma',
      phone: '+91 98765 43210',
      attending: 'yes',
      guestCount: 3,
      events: first ? [{ eventId: first.id, attending: true, count: 3 }] : [],
      meal: 'veg',
      message: 'Wouldn’t miss it for the world!',
    });
    await db.insert(wishes).values([
      { invitationId: inv!.id, name: 'Meenakshi aunty', message: 'Wishing you both a lifetime of love, laughter and chai together. Bahut bahut badhai!' },
      { invitationId: inv!.id, name: 'Kunal', message: 'Finally! Save me a seat right in front of the dance floor.' },
    ]);
    console.log(`seeded ${slug}: guest links ${created.map((g) => `/${slug}/${g.code}`).join(', ')}`);
  }
} finally {
  await pool.end();
}
