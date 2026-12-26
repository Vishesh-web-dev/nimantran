import '@fontsource/bodoni-moda/400.css';
import '@fontsource/bodoni-moda/400-italic.css';
import '@fontsource/bodoni-moda/500.css';
import '@fontsource/bodoni-moda/600.css';
import '@fontsource/jost/400.css';
import '@fontsource/jost/500.css';
import '@fontsource/jost/600.css';
import './chandni.css';
import type { CSSProperties } from 'react';
import type { ThemeModule } from '../../experience/context';
import { CrescentFlourish } from './art';
import { ChandniCouple } from './Couple';
import { ChandniFrame } from './Frame';
import { ChandniGallery } from './Gallery';
import { ChandniHero } from './Hero';
import { ChandniIntro } from './Intro';
import { ChandniCountdown } from './Phases';
import { ChandniTrail } from './Trail';

const CLOUD_TILE = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 40'><path d='M0 40V30Q10 14 28 22Q40 4 60 18Q74 8 92 20Q108 6 128 20Q146 12 160 28V40Z'/></svg>`,
)}")`;
const CITY_TILE = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 240 40'><path d='M0 40V34H30C30 22 40 16 46 6C52 16 62 22 62 34H100V26H108V34H120C120 26 128 22 132 14C136 22 144 26 144 34H176V28H184V34H196C196 24 204 20 208 12C212 20 220 24 220 34H240V40Z'/></svg>`,
)}")`;

function ChandniDivider({ index }: { index: number }) {
  if (index === 0) {
    return (
      <div className="cn-div-moon" aria-hidden>
        <span />
        <svg viewBox="0 0 40 24" focusable="false">
          <path d="M22 3a9 9 0 1 0 3.4 17A7 7 0 1 1 22 3z" fill="currentColor" />
        </svg>
        <span />
      </div>
    );
  }
  return <div className="cn-div" data-to={index % 2 === 0 ? 'a' : 'b'} style={{ '--cn-cloud': CLOUD_TILE, '--cn-city': CITY_TILE } as CSSProperties} aria-hidden />;
}

const chandni: ThemeModule = {
  id: 'chandni',
  className: 'theme-chandni',
  Intro: ChandniIntro,
  Hero: ChandniHero,
  sections: { couple: ChandniCouple, events: ChandniTrail, countdown: ChandniCountdown, gallery: ChandniGallery },
  Divider: ChandniDivider,
  Frame: ChandniFrame,
  Flourish: CrescentFlourish,
  particles: 'stars',
  particleIntensity: 1,
  themeColor: '#0b1430',
};

export default chandni;
