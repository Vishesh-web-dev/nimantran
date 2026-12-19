import type { BlessingSymbol, ThemeId } from './content.js';

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  /** One line for the template picker. */
  blurb: string;
  /** What the opening moment does, shown in the picker. */
  opening: string;
  /** Who it suits — used as a filter in the picker. */
  suits: string[];
  /** Swatches for picker cards: background, surface, ink, accent, highlight. */
  swatches: [string, string, string, string, string];
  defaultAccent: string;
  defaultSymbol: BlessingSymbol;
  defaultMusic: 'shehnai' | 'santoor' | 'sitar' | 'flute' | 'piano';
}

export const THEMES: Record<ThemeId, ThemeMeta> = {
  haveli: {
    id: 'haveli',
    name: 'Haveli',
    blurb: 'A Jodhpur-blue haveli: carved doors open and the camera walks your guests through the house.',
    opening: 'Carved doors with a marigold toran swing open',
    suits: ['Hindu', 'Rajasthani', 'Marwari', 'North Indian'],
    swatches: ['#2c4a8a', '#e9eef7', '#1d2545', '#f2a20c', '#c8236a'],
    defaultAccent: '#f2a20c',
    defaultSymbol: 'ganesha',
    defaultMusic: 'shehnai',
  },
  chandni: {
    id: 'chandni',
    name: 'Chandni',
    blurb: 'A moonlit paper-cut night: sky lanterns rise and your events are joined like a constellation.',
    opening: 'Lanterns float up into a starry sky',
    suits: ['Any faith', 'Evening weddings', 'Destination', 'Reception'],
    swatches: ['#0b1430', '#18244f', '#f3ead3', '#d8b26e', '#c98b8b'],
    defaultAccent: '#d8b26e',
    defaultSymbol: 'om',
    defaultMusic: 'santoor',
  },
  mangalam: {
    id: 'mangalam',
    name: 'Mangalam',
    blurb: 'Kanjeevaram silk and temple gold: a kolam draws itself and brass lamps light the way.',
    opening: 'A kolam is drawn and the lamps are lit',
    suits: ['South Indian', 'Tamil', 'Telugu', 'Kannada', 'Malayali'],
    swatches: ['#5b0f2e', '#fbf6ec', '#2a0b17', '#c99a2e', '#2f6b3a'],
    defaultAccent: '#c99a2e',
    defaultSymbol: 'ganesha',
    defaultMusic: 'flute',
  },
  noor: {
    id: 'noor',
    name: 'Noor',
    blurb: 'A Mughal garden at dusk: a jaali screen opens onto arches, lanterns and a reflecting pool.',
    opening: 'A carved jaali screen parts tile by tile',
    suits: ['Nikah', 'Walima', 'Royal', 'Any faith'],
    swatches: ['#0d3b31', '#eef0e8', '#10261f', '#b8924a', '#9e2b3a'],
    defaultAccent: '#b8924a',
    defaultSymbol: 'bismillah',
    defaultMusic: 'sitar',
  },
  gulaab: {
    id: 'gulaab',
    name: 'Gulaab',
    blurb: 'A modern botanical letter: break the wax seal and the card unfolds into a garden of roses.',
    opening: 'A wax seal breaks and the envelope opens',
    suits: ['Modern', 'Christian', 'Reception', 'Engagement', 'Any faith'],
    swatches: ['#f4dcd6', '#fbf1ee', '#2e1a24', '#9c2f45', '#7f9a7a'],
    defaultAccent: '#9c2f45',
    defaultSymbol: 'none',
    defaultMusic: 'piano',
  },
};

export const THEME_LIST: ThemeMeta[] = Object.values(THEMES);

export const MUSIC_LABELS: Record<ThemeMeta['defaultMusic'], string> = {
  shehnai: 'Shehnai — festive and traditional',
  santoor: 'Santoor — soft and dreamy',
  sitar: 'Sitar — royal and warm',
  flute: 'Bansuri — calm and devotional',
  piano: 'Piano — modern and romantic',
};

export const SYMBOL_LABELS: Record<BlessingSymbol, string> = {
  ganesha: 'Lord Ganesha',
  om: 'Om',
  swastik: 'Swastik',
  'ik-onkar': 'Ik Onkar',
  bismillah: 'Bismillah',
  cross: 'Cross',
  none: 'No symbol',
};

export const DEFAULT_MANTRAS: Partial<Record<BlessingSymbol, string>> = {
  ganesha: '॥ ॐ श्री गणेशाय नमः ॥',
  om: '॥ ॐ ॥',
  swastik: '॥ शुभ विवाह ॥',
  'ik-onkar': 'ੴ ਸਤਿ ਨਾਮੁ',
  bismillah: 'بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ',
  cross: '“Love is patient, love is kind.” — 1 Corinthians 13:4',
};
