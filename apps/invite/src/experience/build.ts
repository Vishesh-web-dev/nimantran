import {
  coupleNames,
  mainEvent,
  visibleEvents,
  type InvitationContent,
  type PublicGuest,
  type PublicInvitation,
  type SectionKey,
} from '@nimantran/shared';
import type { ExperienceActions, ExperienceData, ExperienceMode } from './context';

export interface BuildInput {
  mode: ExperienceMode;
  slug: string;
  content: InvitationContent;
  guest: PublicGuest | null;
  rsvp?: PublicInvitation['rsvp'];
  wishes?: PublicInvitation['wishes'];
  rsvpClosed?: boolean;
  opened: boolean;
  actions: ExperienceActions;
}

export function buildExperience(input: BuildInput): ExperienceData {
  const { content, guest, mode } = input;
  // Live payloads arrive already filtered by the server. Demo/preview filter here;
  // the editor's preview shows everything so private events can be checked too.
  const events =
    mode === 'live' ? content.events : mode === 'preview' ? content.events : visibleEvents(content.events, null, Boolean(guest));
  const main = mainEvent(content, events);
  const hidden = new Set(content.sections.hidden);
  const isGeneral = content.kind === 'general';

  const has: Record<SectionKey, boolean> = {
    blessing: content.blessing.symbol !== 'none' || Boolean(content.blessing.mantra || content.blessing.elders || content.blessing.lead),
    invite: Boolean(content.invite.hosts || content.invite.line || content.invite.closing || guest),
    couple: !isGeneral && Boolean(content.couple.bride.name || content.couple.groom.name),
    countdown: Boolean(main?.date),
    events: events.length > 0,
    venue: events.some((e) => e.address || e.venueName),
    story: content.story.items.length > 0,
    gallery: content.gallery.items.length > 0,
    families: Boolean(content.families.bride.members.trim() || content.families.groom.members.trim()),
    info: content.info.items.length > 0 || content.contacts.length > 0,
    rsvp: true,
    wishes: true,
    footer: true,
  };

  return {
    mode,
    slug: input.slug,
    content,
    guest,
    rsvp: input.rsvp ?? null,
    wishes: input.wishes ?? [],
    rsvpClosed: input.rsvpClosed ?? false,
    opened: input.opened,
    names: coupleNames(content),
    joiner: content.couple.joiner || '&',
    events,
    main,
    shows: (key) => !hidden.has(key) && has[key],
    actions: input.actions,
  };
}

/** Theme accent override → CSS variables on the experience root. */
export function accentVars(content: InvitationContent): Record<string, string> {
  return content.accent ? { '--accent': content.accent } : {};
}

export function musicSource(content: InvitationContent): string {
  if (!content.music.enabled) return '';
  if (content.music.custom?.url) return content.music.custom.url;
  return `/music/${content.music.preset}.mp3`;
}
