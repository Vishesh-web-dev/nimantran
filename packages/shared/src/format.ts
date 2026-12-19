import { coupleNames, mainEvent, type InvitationContent, type InvitationEvent } from './content.js';

/* ─────────────────────────── Dates & times ─────────────────────────── */

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function parseIsoDate(iso: string): { y: number; m: number; d: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  if (m < 1 || m > 12 || d < 1 || d > 31) return null;
  return { y, m, d };
}

function weekday(y: number, m: number, d: number): string {
  return DAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]!;
}

/** "Sunday, 14 February 2027" */
export function formatLongDate(iso: string): string {
  const p = parseIsoDate(iso);
  if (!p) return 'Date to be announced';
  return `${weekday(p.y, p.m, p.d)}, ${p.d} ${MONTHS[p.m - 1]} ${p.y}`;
}

/** "14 Feb 2027" */
export function formatShortDate(iso: string): string {
  const p = parseIsoDate(iso);
  if (!p) return '';
  return `${p.d} ${MONTHS[p.m - 1]!.slice(0, 3)} ${p.y}`;
}

/** Parts for big date displays. */
export function dateParts(iso: string) {
  const p = parseIsoDate(iso);
  if (!p) return null;
  return {
    day: String(p.d).padStart(2, '0'),
    month: MONTHS[p.m - 1]!,
    monthShort: MONTHS[p.m - 1]!.slice(0, 3),
    monthNum: String(p.m).padStart(2, '0'),
    year: String(p.y),
    weekday: weekday(p.y, p.m, p.d),
  };
}

/** "7:30 pm" from "19:30". */
export function formatTime(hhmm: string): string {
  const match = /^(\d{1,2}):(\d{2})$/.exec(hhmm);
  if (!match) return '';
  let h = Number(match[1]);
  const m = match[2];
  const suffix = h >= 12 ? 'pm' : 'am';
  h = h % 12 || 12;
  return m === '00' ? `${h} ${suffix}` : `${h}:${m} ${suffix}`;
}

export function formatTimeRange(start: string, end: string): string {
  const a = formatTime(start);
  const b = formatTime(end);
  if (a && b) return `${a} – ${b}`;
  if (a) return `${a} onwards`;
  return '';
}

/** "14 · 02 · 2027" */
export function numericDate(iso: string, sep = ' · '): string {
  const p = dateParts(iso);
  return p ? [p.day, p.monthNum, p.year].join(sep) : '';
}

/**
 * Event start as a UTC timestamp, treating the wall time as India Standard
 * Time (UTC+5:30), which is what every venue here means.
 */
export function eventStartMs(event: Pick<InvitationEvent, 'date' | 'startTime'>, offsetMinutes = 330): number | null {
  const p = parseIsoDate(event.date);
  if (!p) return null;
  const t = /^(\d{1,2}):(\d{2})$/.exec(event.startTime);
  const h = t ? Number(t[1]) : 0;
  const min = t ? Number(t[2]) : 0;
  return Date.UTC(p.y, p.m - 1, p.d, h, min) - offsetMinutes * 60_000;
}

/* ─────────────────────────── Maps ─────────────────────────── */

export function mapQuery(event: Pick<InvitationEvent, 'venueName' | 'address'>): string {
  return event.address || event.venueName;
}

/** Embeddable map that needs no API key. */
export function mapEmbedUrl(event: Pick<InvitationEvent, 'venueName' | 'address'>): string {
  const q = encodeURIComponent(mapQuery(event));
  return `https://maps.google.com/maps?q=${q}&t=m&z=15&ie=UTF8&iwloc=&output=embed`;
}

/** Opens Google Maps (app on phones) with directions to the venue. */
export function directionsUrl(event: Pick<InvitationEvent, 'venueName' | 'address' | 'mapUrl'>): string {
  if (event.mapUrl && /^https?:\/\//.test(event.mapUrl)) return event.mapUrl;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(mapQuery(event))}`;
}

/* ─────────────────────────── Calendar ─────────────────────────── */

function icsStamp(ms: number): string {
  return new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

function eventWindow(event: InvitationEvent): { start: number; end: number } | null {
  const start = eventStartMs(event);
  if (start == null) return null;
  let end = start + 4 * 3600_000;
  if (event.endTime) {
    const e = eventStartMs({ date: event.date, startTime: event.endTime });
    if (e != null && e > start) end = e;
  }
  return { start, end };
}

export function googleCalendarUrl(event: InvitationEvent, title: string): string | null {
  const w = eventWindow(event);
  if (!w) return null;
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${event.name} · ${title}`,
    dates: `${icsStamp(w.start)}/${icsStamp(w.end)}`,
    details: [event.description, event.dressCode ? `Dress code: ${event.dressCode}` : ''].filter(Boolean).join('\n'),
    location: [event.venueName, event.address].filter(Boolean).join(', '),
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function icsFile(event: InvitationEvent, title: string, url: string): string | null {
  const w = eventWindow(event);
  if (!w) return null;
  const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/[,;]/g, (c) => `\\${c}`).replace(/\n/g, '\\n');
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Nimantran//Invitation//EN',
    'BEGIN:VEVENT',
    `UID:${event.id}@nimantran`,
    `DTSTAMP:${icsStamp(Date.now())}`,
    `DTSTART:${icsStamp(w.start)}`,
    `DTEND:${icsStamp(w.end)}`,
    `SUMMARY:${esc(`${event.name} · ${title}`)}`,
    `LOCATION:${esc([event.venueName, event.address].filter(Boolean).join(', '))}`,
    `DESCRIPTION:${esc([event.description, url].filter(Boolean).join('\n'))}`,
    `URL:${url}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

/* ─────────────────────────── Guests & sharing ─────────────────────────── */

/**
 * Which events a visitor sees. General link: public events only.
 * Personal link: the guest's events (null = all public events).
 */
export function visibleEvents(events: InvitationEvent[], guestEventIds: string[] | null | undefined, isGuest: boolean): InvitationEvent[] {
  if (isGuest && guestEventIds && guestEventIds.length > 0) {
    const allowed = new Set(guestEventIds);
    return events.filter((e) => allowed.has(e.id));
  }
  return events.filter((e) => e.visibility === 'public');
}

export function inviteUrl(siteUrl: string, slug: string, code?: string | null): string {
  const base = siteUrl.replace(/\/+$/, '');
  return code ? `${base}/${slug}/${code}` : `${base}/${slug}`;
}

export const DEFAULT_WHATSAPP_TEMPLATE =
  'Namaste {name} 🙏\n\nWith great joy we invite you to the wedding of {couple}.\n\n📅 {date}\n\nPlease open your invitation and let us know if you can join us:\n{link}\n\nWith love,\n{hosts}';

export function fillTemplate(template: string, vars: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => vars[key] ?? '');
}

export function whatsappMessage(
  content: InvitationContent,
  opts: { guestName: string; link: string; template?: string },
): string {
  const [a, b] = coupleNames(content);
  const main = mainEvent(content);
  return fillTemplate(opts.template || DEFAULT_WHATSAPP_TEMPLATE, {
    name: opts.guestName,
    couple: `${a} & ${b}`,
    date: main?.date ? formatLongDate(main.date) : '',
    link: opts.link,
    hosts: content.invite.hosts || content.footer.signoff || `${a} & ${b}`,
  });
}

/** wa.me wants digits only, with country code. Assumes India for 10-digit numbers. */
export function whatsappLink(phone: string, message: string): string {
  let digits = phone.replace(/[^0-9]/g, '');
  if (digits.length === 10) digits = `91${digits}`;
  if (digits.startsWith('0') && digits.length === 11) digits = `91${digits.slice(1)}`;
  const text = encodeURIComponent(message);
  return digits ? `https://wa.me/${digits}?text=${text}` : `https://wa.me/?text=${text}`;
}

export function telLink(phone: string): string {
  return `tel:${phone.replace(/[^+0-9]/g, '')}`;
}
