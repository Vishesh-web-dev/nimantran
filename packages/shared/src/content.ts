import { z } from 'zod';

/**
 * The invitation content model. One JSON document per invitation, stored as a
 * draft (edited in the admin) and a published copy (what guests see).
 *
 * Every field has a default so a half-filled draft still renders: templates
 * never have to guard against `undefined` for structural fields.
 */

const str = (max = 400) => z.string().max(max).default('');

export const mediaRefSchema = z.object({
  url: z.string().max(2000),
  /** Set when the file lives in our media library (so it can be cleaned up). */
  mediaId: z.string().max(64).optional(),
  alt: z.string().max(200).optional(),
  kind: z.enum(['image', 'video', 'audio']).optional(),
  /** Focal point in percent, used for object-position when cropping. */
  focalX: z.number().min(0).max(100).optional(),
  focalY: z.number().min(0).max(100).optional(),
});
export type MediaRef = z.infer<typeof mediaRefSchema>;

export const personSchema = z.object({
  /** Short name used in the big title: "Diya". */
  name: str(60),
  /** Full name: "Diya Mittal". */
  fullName: str(120),
  /** "Daughter of Mrs. Shalini & Mr. Aakash Mittal" — written freely. */
  parents: str(240),
  about: str(600),
  instagram: str(80),
  photo: mediaRefSchema.nullable().default(null),
});
export type Person = z.infer<typeof personSchema>;

export const EVENT_ICONS = [
  'ganesh-puja',
  'haldi',
  'mehendi',
  'sangeet',
  'cocktail',
  'baraat',
  'wedding',
  'pheras',
  'nikah',
  'anand-karaj',
  'church',
  'reception',
  'engagement',
  'party',
  'dinner',
  'other',
] as const;
export type EventIcon = (typeof EVENT_ICONS)[number];

export const eventSchema = z.object({
  /** Stable id (guests reference it to get access to private events). */
  id: z.string().min(1).max(64),
  name: z.string().max(80).default('Event'),
  icon: z.enum(EVENT_ICONS).default('other'),
  /** ISO date, e.g. 2027-02-14. Empty = date to be announced. */
  date: str(10),
  /** 24h "HH:MM". */
  startTime: str(5),
  endTime: str(5),
  venueName: str(160),
  address: str(400),
  /** A Google Maps link the couple pasted (place link, short link, anything). */
  mapUrl: str(1000),
  dressCode: str(160),
  description: str(800),
  image: mediaRefSchema.nullable().default(null),
  /**
   * public: everyone with the general link sees it.
   * private: only guests the admin assigns to it see it.
   */
  visibility: z.enum(['public', 'private']).default('public'),
});
export type InvitationEvent = z.infer<typeof eventSchema>;

export const galleryItemSchema = z.object({
  media: mediaRefSchema,
  caption: str(200),
});

export const storyItemSchema = z.object({
  date: str(60),
  title: str(120),
  text: str(600),
  image: mediaRefSchema.nullable().default(null),
});

export const INFO_ICONS = [
  'hashtag',
  'weather',
  'parking',
  'stay',
  'dress',
  'gift',
  'food',
  'travel',
  'staff',
  'phone',
  'camera',
  'heart',
  'info',
] as const;

export const infoItemSchema = z.object({
  icon: z.enum(INFO_ICONS).default('info'),
  title: str(80),
  text: str(400),
  link: str(500),
});

export const contactSchema = z.object({
  name: str(80),
  role: str(80),
  phone: str(30),
});

export const BLESSING_SYMBOLS = ['ganesha', 'om', 'swastik', 'ik-onkar', 'bismillah', 'cross', 'none'] as const;
export type BlessingSymbol = (typeof BLESSING_SYMBOLS)[number];

export const SECTION_KEYS = [
  'blessing',
  'invite',
  'couple',
  'countdown',
  'events',
  'venue',
  'story',
  'gallery',
  'families',
  'info',
  'rsvp',
  'wishes',
  'footer',
] as const;
export type SectionKey = (typeof SECTION_KEYS)[number];

export const THEME_IDS = ['haveli', 'chandni', 'mangalam', 'noor', 'gulaab'] as const;
export type ThemeId = (typeof THEME_IDS)[number];

/** Languages a guest can read the invitation in. The couple always writes in English. */
export const LANGS = ['en', 'gu'] as const;
export type Lang = (typeof LANGS)[number];
export const LANG_NAMES: Record<Lang, string> = { en: 'English', gu: 'ગુજરાતી' };

/** One translated line. `manual` marks text the couple wrote themselves (never overwritten). */
export const translationSchema = z.object({
  text: z.string().max(4000),
  manual: z.boolean().optional(),
});
export type Translation = z.infer<typeof translationSchema>;

export const MUSIC_PRESETS = ['shehnai', 'santoor', 'sitar', 'flute', 'piano'] as const;
export type MusicPreset = (typeof MUSIC_PRESETS)[number];

export const invitationContentSchema = z.object({
  version: z.literal(1).default(1),
  theme: z.enum(THEME_IDS).default('haveli'),
  /** Overrides the theme's accent colour (hex). Empty = theme default. */
  accent: z
    .string()
    .regex(/^(#[0-9a-fA-F]{6})?$/)
    .default(''),
  kind: z.enum(['wedding', 'engagement', 'reception', 'general']).default('wedding'),

  couple: z
    .object({
      bride: personSchema.default(personSchema.parse({})),
      groom: personSchema.default(personSchema.parse({})),
      /** Whose name comes first in titles. */
      order: z.enum(['groom-first', 'bride-first']).default('groom-first'),
      /** Joiner between the names: "weds", "&", "संग". */
      joiner: z.string().max(20).default('weds'),
    })
    .default({ bride: personSchema.parse({}), groom: personSchema.parse({}), order: 'groom-first', joiner: 'weds' }),

  /** For kind = general: the event title shown instead of the couple. */
  title: str(120),

  hero: z
    .object({
      /** Line above the names: "Together with their families". */
      kicker: str(120),
      /** Line under the names: "are getting married". */
      tagline: str(160),
      /** Main photo (couple / pre-wedding). */
      image: mediaRefSchema.nullable().default(null),
      /** Optional looping background video for the hero. */
      video: mediaRefSchema.nullable().default(null),
      /** Optional custom artwork replacing the template's illustrated backdrop. */
      artwork: mediaRefSchema.nullable().default(null),
    })
    .default({ kicker: '', tagline: '', image: null, video: null, artwork: null }),

  blessing: z
    .object({
      symbol: z.enum(BLESSING_SYMBOLS).default('ganesha'),
      mantra: str(300),
      /** "With the heavenly blessings of" */
      lead: str(160),
      /** Names of the grandparents / elders. One per line. */
      elders: str(600),
    })
    .default({ symbol: 'ganesha', mantra: '', lead: '', elders: '' }),

  invite: z
    .object({
      /** "Mrs. Reena & Mr. Rajiv Kapoor" — the hosts who invite. */
      hosts: str(300),
      /** "request the pleasure of your company at the wedding of" */
      line: str(400),
      /** Closing line under the names. */
      closing: str(400),
    })
    .default({ hosts: '', line: '', closing: '' }),

  families: z
    .object({
      title: str(80),
      bride: z.object({ title: str(80), members: str(1500) }).default({ title: '', members: '' }),
      groom: z.object({ title: str(80), members: str(1500) }).default({ title: '', members: '' }),
    })
    .default({ title: '', bride: { title: '', members: '' }, groom: { title: '', members: '' } }),

  events: z.array(eventSchema).max(20).default([]),

  venue: z
    .object({
      /** Which event's location the big map shows. Empty = first event with an address. */
      eventId: str(64),
      title: str(80),
      note: str(400),
    })
    .default({ eventId: '', title: '', note: '' }),

  story: z
    .object({ title: str(80), items: z.array(storyItemSchema).max(12).default([]) })
    .default({ title: '', items: [] }),

  gallery: z
    .object({ title: str(80), subtitle: str(200), items: z.array(galleryItemSchema).max(40).default([]) })
    .default({ title: '', subtitle: '', items: [] }),

  info: z
    .object({ title: str(80), items: z.array(infoItemSchema).max(12).default([]) })
    .default({ title: '', items: [] }),

  contacts: z.array(contactSchema).max(8).default([]),

  rsvp: z
    .object({
      title: str(80),
      note: str(300),
      /** ISO date after which the form closes. */
      deadline: str(10),
      askMeal: z.boolean().default(false),
      /** Max people one general (non-personal) RSVP may bring. */
      maxGuests: z.number().int().min(1).max(50).default(6),
      /** Optional WhatsApp number shown as an alternative. */
      whatsapp: str(30),
    })
    .default({ title: '', note: '', deadline: '', askMeal: false, maxGuests: 6, whatsapp: '' }),

  wishes: z.object({ title: str(80), note: str(200) }).default({ title: '', note: '' }),

  countdown: z.object({ title: str(80), eventId: str(64) }).default({ title: '', eventId: '' }),

  footer: z
    .object({
      message: str(400),
      signoff: str(200),
      hashtag: str(60),
    })
    .default({ message: '', signoff: '', hashtag: '' }),

  music: z
    .object({
      enabled: z.boolean().default(true),
      /** Built-in track, used when no custom file is set. */
      preset: z.enum(MUSIC_PRESETS).default('shehnai'),
      custom: mediaRefSchema.nullable().default(null),
      title: str(120),
    })
    .default({ enabled: true, preset: 'shehnai', custom: null, title: '' }),

  branding: z
    .object({
      logo: mediaRefSchema.nullable().default(null),
      /** Two letters / short text for the seal and monogram: "A & D". */
      monogram: str(12),
    })
    .default({ logo: null, monogram: '' }),

  seo: z
    .object({ title: str(120), description: str(300), image: mediaRefSchema.nullable().default(null) })
    .default({ title: '', description: '', image: null }),

  i18n: z
    .object({
      /** Language of the general link. Personal links follow each guest's language. */
      defaultLang: z.enum(LANGS).default('en'),
      /** Gujarati text keyed by the English it translates. Filled automatically; the couple can rewrite any line. */
      gu: z.record(z.string().max(4000), translationSchema).default({}),
    })
    .default({ defaultLang: 'en', gu: {} }),

  sections: z
    .object({
      order: z.array(z.enum(SECTION_KEYS)).default([...SECTION_KEYS]),
      hidden: z.array(z.enum(SECTION_KEYS)).default([]),
    })
    .default({ order: [...SECTION_KEYS], hidden: [] }),
});

export type InvitationContent = z.infer<typeof invitationContentSchema>;
export type InvitationContentInput = z.input<typeof invitationContentSchema>;

/** Parses untrusted / partial JSON into a complete content document. */
export function normalizeContent(raw: unknown): InvitationContent {
  const result = invitationContentSchema.safeParse(raw ?? {});
  if (result.success) return completeSections(result.data);
  // Salvage what we can: drop invalid top-level keys one at a time.
  const input = (raw && typeof raw === 'object' ? { ...(raw as Record<string, unknown>) } : {}) as Record<string, unknown>;
  for (const issue of result.error.issues) {
    const key = issue.path[0];
    if (typeof key === 'string') delete input[key];
  }
  const retry = invitationContentSchema.safeParse(input);
  return completeSections(retry.success ? retry.data : invitationContentSchema.parse({}));
}

/** Makes sure every known section appears exactly once in the order list. */
function completeSections(content: InvitationContent): InvitationContent {
  const seen = new Set<SectionKey>();
  const order: SectionKey[] = [];
  for (const key of content.sections.order) {
    if (!seen.has(key)) {
      seen.add(key);
      order.push(key);
    }
  }
  for (const key of SECTION_KEYS) if (!seen.has(key)) order.push(key);
  return { ...content, sections: { ...content.sections, order } };
}

/** Names in title order, e.g. ["Aarav", "Diya"]. */
export function coupleNames(content: InvitationContent): [string, string] {
  const { bride, groom, order } = content.couple;
  const b = bride.name || 'Bride';
  const g = groom.name || 'Groom';
  return order === 'bride-first' ? [b, g] : [g, b];
}

export function invitationTitle(content: InvitationContent): string {
  if (content.kind === 'general' && content.title) return content.title;
  const [a, b] = coupleNames(content);
  return `${a} ${content.couple.joiner || '&'} ${b}`;
}

/** The event used for the countdown and "save the date": explicit pick, else the wedding, else the first dated one. */
export function mainEvent(content: InvitationContent, events = content.events): InvitationEvent | undefined {
  const explicit = content.countdown.eventId && events.find((e) => e.id === content.countdown.eventId);
  if (explicit) return explicit;
  const wedding = events.find((e) => ['wedding', 'pheras', 'nikah', 'anand-karaj', 'church'].includes(e.icon) && e.date);
  return wedding ?? events.find((e) => e.date) ?? events[0];
}

export function newEventId(): string {
  return `ev_${Math.random().toString(36).slice(2, 10)}`;
}
