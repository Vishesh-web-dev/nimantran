import type { SectionKey } from '@nimantran/shared';
import type { ComponentType } from 'react';
import type { SectionProps } from '../experience/context';
import { Blessing, Couple, Families, Footer, Info, Invite, Story } from './basic';
import { Countdown } from './Countdown';
import { Events, Venue } from './Events';
import { Gallery } from './Gallery';
import { Rsvp } from './Rsvp';
import { Wishes } from './Wishes';

export const DEFAULT_SECTIONS: Record<SectionKey, ComponentType<SectionProps>> = {
  blessing: Blessing,
  invite: Invite,
  couple: Couple,
  countdown: Countdown,
  events: Events,
  venue: Venue,
  story: Story,
  gallery: Gallery,
  families: Families,
  info: Info,
  rsvp: Rsvp,
  wishes: Wishes,
  footer: Footer,
};
