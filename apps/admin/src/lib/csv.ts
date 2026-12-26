import Papa from 'papaparse';
import type { Guest, GuestInput, InvitationEvent, Lang, Rsvp } from '@nimantran/shared';
import { inviteUrl } from '@nimantran/shared';

export function downloadText(filename: string, text: string, type = 'text/csv;charset=utf-8') {
  const blob = new Blob(['\uFEFF' + text], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export const GUEST_CSV_HEADERS = ['name', 'phone', 'side', 'group', 'maxGuests', 'events', 'language', 'gujarati name'] as const;

export function guestTemplateCsv(): string {
  return Papa.unparse({
    fields: [...GUEST_CSV_HEADERS],
    data: [
      ['Sharma Family', '9876543210', 'groom', 'Family', '4', '', 'english', ''],
      ['Patel Family', '98250 12345', 'bride', 'Family', '5', '', 'gujarati', ''],
      ['Priya & Rohan', '+91 98765 00000', 'bride', 'College friends', '2', 'Sangeet; Wedding', 'gujarati', 'પ્રિયા અને રોહન'],
    ],
  });
}

/** "gujarati", "gu", "Guj", "ગુજરાતી" → gu; anything else → en. */
export function parseLang(value: string | undefined): Lang {
  const v = (value ?? '').trim().toLowerCase();
  return v.startsWith('gu') || v.startsWith('ગુ') ? 'gu' : 'en';
}

export interface ParsedGuestRow {
  line: number;
  input: GuestInput;
  /** Event names in the file that don't match any event. */
  unknownEvents: string[];
  problems: string[];
}

const norm = (s: string) => s.trim().toLowerCase();

export function parseGuestCsv(text: string, events: InvitationEvent[]): { rows: ParsedGuestRow[]; error?: string } {
  const parsed = Papa.parse<Record<string, string>>(text, {
    header: true,
    skipEmptyLines: 'greedy',
    transformHeader: (h) => h.trim().replace(/[\s_-]+/g, '').toLowerCase(),
  });
  const fields = parsed.meta.fields ?? [];
  if (!fields.includes('name')) {
    return { rows: [], error: 'We couldn’t find a “name” column. Download the CSV template to see the expected columns.' };
  }
  const byName = new Map(events.map((e) => [norm(e.name), e.id]));
  const rows: ParsedGuestRow[] = parsed.data.map((raw, i) => {
    const problems: string[] = [];
    const name = (raw.name ?? '').trim();
    if (!name) problems.push('Name is missing');
    const sideRaw = norm(raw.side ?? '');
    const side: 'bride' | 'groom' | 'both' = sideRaw.startsWith('bride') ? 'bride' : sideRaw.startsWith('groom') ? 'groom' : 'both';
    const maxRaw = (raw.maxguests ?? '').trim();
    let maxGuests = 2;
    if (maxRaw) {
      const n = Number(maxRaw);
      if (Number.isInteger(n) && n >= 1 && n <= 50) maxGuests = n;
      else problems.push('Max guests should be a number from 1 to 50');
    }
    const phone = (raw.phone ?? '').trim();
    if (phone && !/^[+0-9 ()-]*$/.test(phone)) problems.push('Phone can only have digits, spaces and +');
    const eventNames = (raw.events ?? '').split(/[;|,]/).map((s) => s.trim()).filter(Boolean);
    const ids: string[] = [];
    const unknownEvents: string[] = [];
    for (const n of eventNames) {
      const id = byName.get(norm(n));
      if (id) ids.push(id);
      else unknownEvents.push(n);
    }
    return {
      line: i + 2,
      input: {
        name,
        phone,
        side,
        group: (raw.group ?? '').trim(),
        maxGuests,
        eventIds: ids.length > 0 ? ids : null,
        lang: parseLang(raw.language ?? raw.lang),
        ...(() => {
          const local = (raw.gujaratiname ?? raw.namegujarati ?? raw.namegu ?? '').trim();
          return local ? { nameLocal: local } : {};
        })(),
      },
      unknownEvents,
      problems,
    };
  });
  return { rows };
}

export function exportGuestsCsv(guests: Guest[], events: InvitationEvent[], siteUrl: string, slug: string): string {
  const names = new Map(events.map((e) => [e.id, e.name]));
  return Papa.unparse({
    fields: ['name', 'phone', 'side', 'group', 'maxGuests', 'events', 'language', 'gujarati name', 'personal link', 'sent', 'opened', 'rsvp', 'people coming'],
    data: guests.map((g) => [
      g.name,
      g.phone,
      g.side,
      g.group,
      g.maxGuests,
      g.eventIds ? g.eventIds.map((id) => names.get(id) ?? id).join('; ') : '',
      g.lang === 'gu' ? 'gujarati' : 'english',
      g.nameLocal,
      inviteUrl(siteUrl, slug, g.code),
      g.sentAt ? 'yes' : 'no',
      g.openCount,
      g.rsvp?.attending ?? '',
      g.rsvp?.attending === 'yes' ? g.rsvp.guestCount : '',
    ]),
  });
}

export function exportRsvpsCsv(rsvps: Rsvp[], events: InvitationEvent[]): string {
  const names = new Map(events.map((e) => [e.id, e.name]));
  return Papa.unparse({
    fields: ['name', 'invited as', 'phone', 'attending', 'people', 'events', 'meal', 'message', 'updated'],
    data: rsvps.map((r) => [
      r.name,
      r.guestName ?? 'General link',
      r.phone,
      r.attending,
      r.attending === 'yes' ? r.guestCount : 0,
      r.events.map((e) => `${names.get(e.eventId) ?? e.eventId}: ${e.attending ? `yes (${e.count})` : 'no'}`).join('; '),
      r.meal,
      r.message,
      r.updatedAt,
    ]),
  });
}
