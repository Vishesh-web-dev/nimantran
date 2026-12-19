import '@fontsource/marcellus/400.css';
import '@fontsource/hind-madurai/300.css';
import '@fontsource/hind-madurai/400.css';
import '@fontsource/hind-madurai/500.css';
import '@fontsource/hind-madurai/600.css';
import '@fontsource/hind-madurai/700.css';
import '@fontsource/noto-serif-tamil/400.css';
import '@fontsource/noto-serif-tamil/600.css';
import './mangalam.css';
import type { CSSProperties } from 'react';
import type { ThemeModule } from '../../experience/context';
import { LampFlourish } from './art';
import { MangalamFrame } from './Frame';
import { MangalamHero } from './Hero';
import { MangalamIntro } from './Intro';
import { GARLAND } from './patterns';
import { MangalamBlessing, MangalamCountdown, MangalamEvents } from './Sections';

function MangalamDivider({ index }: { index: number }) {
  return <div className="mg-div" data-i={index} style={{ '--mg-garland': GARLAND } as CSSProperties} aria-hidden />;
}

const mangalam: ThemeModule = {
  id: 'mangalam',
  className: 'theme-mangalam',
  Intro: MangalamIntro,
  Hero: MangalamHero,
  sections: { events: MangalamEvents, countdown: MangalamCountdown, blessing: MangalamBlessing },
  Divider: MangalamDivider,
  Frame: MangalamFrame,
  Flourish: LampFlourish,
  particles: 'jasmine',
  particleIntensity: 0.8,
  themeColor: '#5b0f2e',
};

export default mangalam;
