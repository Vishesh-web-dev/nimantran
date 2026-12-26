import type { InvitationContent, Lang, Translation } from './content.js';

/**
 * Translating an invitation. The couple writes everything in English; each
 * piece of guest-facing text is translated once and kept in
 * `content.i18n.gu`, keyed by the English it came from. Keying by the source
 * means a line that is edited, moved or deleted simply stops matching, and
 * the same words used twice share one translation.
 */

export interface TranslatableField {
  /** Where the text lives, for writing the translation back. */
  path: Array<string | number>;
  /** Studio grouping and label, e.g. "Events" / "Sangeet · venue". */
  group: string;
  label: string;
  text: string;
}

/** Text that is already in Gujarati, Devanagari etc. (no Latin letters) needs no translating. */
const needsTranslation = (text: string) => /[A-Za-z]/.test(text);

/** Every line of guest-facing text the couple wrote, in page order. */
export function translatableFields(c: InvitationContent): TranslatableField[] {
  const out: TranslatableField[] = [];
  const add = (group: string, label: string, path: Array<string | number>, text: string) => {
    const t = text.trim();
    if (t && needsTranslation(t)) out.push({ group, label, path, text });
  };

  const { couple } = c;
  for (const side of couple.order === 'bride-first' ? (['bride', 'groom'] as const) : (['groom', 'bride'] as const)) {
    const p = couple[side];
    const who = side === 'bride' ? 'Bride' : 'Groom';
    add('Couple', `${who} · name`, ['couple', side, 'name'], p.name);
    add('Couple', `${who} · full name`, ['couple', side, 'fullName'], p.fullName);
    add('Couple', `${who} · parents`, ['couple', side, 'parents'], p.parents);
    add('Couple', `${who} · about`, ['couple', side, 'about'], p.about);
  }
  add('Couple', 'Between the names', ['couple', 'joiner'], couple.joiner);
  add('Opening', 'Event title', ['title'], c.title);
  add('Opening', 'Line above the names', ['hero', 'kicker'], c.hero.kicker);
  add('Opening', 'Line under the names', ['hero', 'tagline'], c.hero.tagline);
  add('Blessing', 'Mantra', ['blessing', 'mantra'], c.blessing.mantra);
  add('Blessing', 'Blessings line', ['blessing', 'lead'], c.blessing.lead);
  add('Blessing', 'Elders', ['blessing', 'elders'], c.blessing.elders);
  add('Invitation', 'Hosts', ['invite', 'hosts'], c.invite.hosts);
  add('Invitation', 'Invitation line', ['invite', 'line'], c.invite.line);
  add('Invitation', 'Closing line', ['invite', 'closing'], c.invite.closing);

  c.events.forEach((e, i) => {
    const name = e.name || `Event ${i + 1}`;
    add('Events', `${name} · name`, ['events', i, 'name'], e.name);
    add('Events', `${name} · venue`, ['events', i, 'venueName'], e.venueName);
    add('Events', `${name} · address`, ['events', i, 'address'], e.address);
    add('Events', `${name} · dress code`, ['events', i, 'dressCode'], e.dressCode);
    add('Events', `${name} · description`, ['events', i, 'description'], e.description);
  });
  add('Venue', 'Title', ['venue', 'title'], c.venue.title);
  add('Venue', 'Note', ['venue', 'note'], c.venue.note);

  add('Story', 'Title', ['story', 'title'], c.story.title);
  c.story.items.forEach((s, i) => {
    add('Story', `Moment ${i + 1} · date`, ['story', 'items', i, 'date'], s.date);
    add('Story', `Moment ${i + 1} · title`, ['story', 'items', i, 'title'], s.title);
    add('Story', `Moment ${i + 1} · text`, ['story', 'items', i, 'text'], s.text);
  });
  add('Photos', 'Title', ['gallery', 'title'], c.gallery.title);
  add('Photos', 'Subtitle', ['gallery', 'subtitle'], c.gallery.subtitle);
  c.gallery.items.forEach((g, i) => add('Photos', `Photo ${i + 1} · caption`, ['gallery', 'items', i, 'caption'], g.caption));

  add('Families', 'Title', ['families', 'title'], c.families.title);
  add('Families', 'Groom’s side · title', ['families', 'groom', 'title'], c.families.groom.title);
  add('Families', 'Groom’s side · members', ['families', 'groom', 'members'], c.families.groom.members);
  add('Families', 'Bride’s side · title', ['families', 'bride', 'title'], c.families.bride.title);
  add('Families', 'Bride’s side · members', ['families', 'bride', 'members'], c.families.bride.members);

  add('Good to know', 'Title', ['info', 'title'], c.info.title);
  c.info.items.forEach((it, i) => {
    add('Good to know', `${it.title || `Item ${i + 1}`} · title`, ['info', 'items', i, 'title'], it.title);
    add('Good to know', `${it.title || `Item ${i + 1}`} · text`, ['info', 'items', i, 'text'], it.text);
  });
  c.contacts.forEach((ct, i) => {
    add('Good to know', `Contact ${i + 1} · name`, ['contacts', i, 'name'], ct.name);
    add('Good to know', `Contact ${i + 1} · role`, ['contacts', i, 'role'], ct.role);
  });

  add('RSVP & wishes', 'Countdown title', ['countdown', 'title'], c.countdown.title);
  add('RSVP & wishes', 'RSVP title', ['rsvp', 'title'], c.rsvp.title);
  add('RSVP & wishes', 'RSVP note', ['rsvp', 'note'], c.rsvp.note);
  add('RSVP & wishes', 'Wishes title', ['wishes', 'title'], c.wishes.title);
  add('RSVP & wishes', 'Wishes note', ['wishes', 'note'], c.wishes.note);
  add('Closing', 'Message', ['footer', 'message'], c.footer.message);
  add('Closing', 'Sign-off', ['footer', 'signoff'], c.footer.signoff);
  return out;
}

const key = (text: string) => text.trim();

/** The translation guests see for one English line, or undefined. */
export function translationFor(c: InvitationContent, text: string): string | undefined {
  return c.i18n.gu[key(text)]?.text || undefined;
}

/** English lines with no Gujarati yet (unique, in page order). */
export function missingTranslations(c: InvitationContent): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const f of translatableFields(c)) {
    const k = key(f.text);
    if (seen.has(k) || c.i18n.gu[k]?.text) continue;
    seen.add(k);
    out.push(k);
  }
  return out;
}

/**
 * New translation memory: the automatic results added, lines the couple
 * rewrote kept, and entries for text that no longer appears dropped.
 */
export function mergeTranslations(c: InvitationContent, auto: Record<string, string>): Record<string, Translation> {
  const live = new Set(translatableFields(c).map((f) => key(f.text)));
  const next: Record<string, Translation> = {};
  for (const k of live) {
    const had = c.i18n.gu[k];
    if (had?.manual || (had?.text && !auto[k])) next[k] = had;
    else if (auto[k]) next[k] = { text: auto[k] };
  }
  return next;
}

function setIn(obj: unknown, path: Array<string | number>, value: string): void {
  let cur = obj as Record<string | number, unknown>;
  for (let i = 0; i < path.length - 1; i++) cur = cur[path[i]!] as Record<string | number, unknown>;
  cur[path[path.length - 1]!] = value;
}

/** The content as a guest reading `lang` sees it. Untranslated lines stay in English. */
export function localizeContent(c: InvitationContent, lang: Lang): InvitationContent {
  if (lang === 'en') return c;
  const fields = translatableFields(c);
  if (!fields.some((f) => c.i18n.gu[key(f.text)]?.text)) return c;
  const copy = structuredClone(c);
  for (const f of fields) {
    const t = c.i18n.gu[key(f.text)]?.text;
    if (t) setIn(copy, f.path, t);
  }
  return copy;
}

/** A guest's language from a URL value, falling back to the invitation default. */
export function resolveLang(value: string | null | undefined, fallback: Lang): Lang {
  return value === 'gu' || value === 'en' ? value : fallback;
}
