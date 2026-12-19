import '@fontsource/amiri/400.css';
import '@fontsource/amiri/400-italic.css';
import '@fontsource/amiri/700.css';
import '@fontsource/amiri/700-italic.css';
import '@fontsource/aref-ruqaa/400.css';
import '@fontsource/aref-ruqaa/700.css';
import './noor.css';
import type { CSSProperties } from 'react';
import type { ThemeModule } from '../../experience/context';
import { StarFlourish } from './art';
import { NoorFrame } from './Frame';
import { NoorHero } from './Hero';
import { NoorIntro } from './Intro';
import { NoorBlessing, NoorEvents, NoorGallery } from './Sections';

function NoorDivider({ index }: { index: number }) {
  const from = index === 0 ? 'hero' : (index - 1) % 2 === 0 ? 'a' : 'b';
  const to = index % 2 === 0 ? 'a' : 'b';
  return <div className="nr-div" data-from={from} data-to={to} style={{ '--nr-i': index } as CSSProperties} aria-hidden />;
}

const noor: ThemeModule = {
  id: 'noor',
  className: 'theme-noor',
  Intro: NoorIntro,
  Hero: NoorHero,
  sections: { events: NoorEvents, gallery: NoorGallery, blessing: NoorBlessing },
  Divider: NoorDivider,
  Frame: NoorFrame,
  Flourish: StarFlourish,
  particles: 'gold',
  particleIntensity: 0.8,
  themeColor: '#0d3b31',
};

export default noor;
