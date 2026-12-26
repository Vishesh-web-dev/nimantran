import type { EventIcon, SectionKey } from '@nimantran/shared';
import { INFO_ICONS } from '@nimantran/shared';

export const EVENT_ICON_LABELS: Record<EventIcon, string> = {
  'ganesh-puja': 'Ganesh puja',
  haldi: 'Haldi',
  mehendi: 'Mehendi',
  sangeet: 'Sangeet',
  cocktail: 'Cocktail evening',
  baraat: 'Baraat',
  wedding: 'Wedding ceremony',
  pheras: 'Pheras',
  nikah: 'Nikah',
  'anand-karaj': 'Anand Karaj',
  church: 'Church ceremony',
  reception: 'Reception',
  engagement: 'Engagement',
  party: 'Party',
  dinner: 'Dinner',
  other: 'Something else',
};

export const INFO_ICON_LABELS: Record<(typeof INFO_ICONS)[number], string> = {
  hashtag: 'Hashtag',
  weather: 'Weather',
  parking: 'Parking',
  stay: 'Stay',
  dress: 'What to wear',
  gift: 'Gifts',
  food: 'Food',
  travel: 'Getting there',
  staff: 'Drivers & staff',
  phone: 'Phone',
  camera: 'Photos',
  heart: 'Heart',
  info: 'General note',
};

export const SECTION_LABELS: Record<SectionKey, { name: string; hint: string }> = {
  blessing: { name: 'Blessing', hint: 'Sacred symbol, mantra and the elders’ blessings.' },
  invite: { name: 'Invitation wording', hint: 'Who is inviting, and the invitation line.' },
  couple: { name: 'The couple', hint: 'Introductions for the bride and groom.' },
  countdown: { name: 'Countdown', hint: 'Days, hours and minutes until the big day.' },
  events: { name: 'Events', hint: 'Every function with its time, venue and dress code.' },
  venue: { name: 'Venue & map', hint: 'A Google map with directions to the venue.' },
  story: { name: 'Our story', hint: 'The timeline of how you met.' },
  gallery: { name: 'Photo gallery', hint: 'Your photos in a scrolling gallery.' },
  families: { name: 'Our families', hint: 'Family members from both sides.' },
  info: { name: 'Good to know', hint: 'Parking, weather, stay and other guest tips.' },
  rsvp: { name: 'RSVP', hint: 'Lets guests tell you if they’re coming.' },
  wishes: { name: 'Wishes', hint: 'A guestbook where guests leave blessings.' },
  footer: { name: 'Closing message', hint: 'Thank-you note, sign-off and hashtag.' },
};

/** The preview section to scroll to for each editor tab. */
export const TAB_SECTION: Record<string, SectionKey | null> = {
  overview: null,
  template: null,
  names: 'couple',
  events: 'events',
  photos: 'gallery',
  details: 'info',
  music: null,
  sections: null,
  language: null,
  guests: null,
  rsvps: 'rsvp',
  wishes: 'wishes',
  settings: null,
};
