import '@fontsource/rozha-one/400.css';
import '@fontsource/spectral/400.css';
import '@fontsource/spectral/400-italic.css';
import '@fontsource/spectral/600.css';
import '@fontsource/yatra-one/400.css';
import '@fontsource/tiro-devanagari-sanskrit/400.css';
import './haveli.css';
import type { CSSProperties } from 'react';
import type { ThemeModule } from '../../experience/context';
import { archPath } from '../../ornaments/arch';
import { LotusFlourish, Toran } from './art';
import { HaveliBanners } from './Banners';
import { HaveliFrame } from './Frame';
import { HaveliHero } from './Hero';
import { HaveliIntro } from './Intro';
import { HaveliPolaroids } from './Polaroids';
import { HaveliWalk } from './Walk';

const ROW = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 30'><path d='${archPath(40, 26, { x: 4, y: 4, spring: 20, lobes: 2 })}'/></svg>`,
)}")`;

function HaveliDivider({ index }: { index: number }) {
  if (index === 0) {
    return (
      <div className="hv-div-toran" aria-hidden>
        <Toran width={900} flowers={31} />
      </div>
    );
  }
  return <div className="hv-div" data-to={index % 2 === 0 ? 'a' : 'b'} style={{ '--hv-row': ROW } as CSSProperties} aria-hidden />;
}

const haveli: ThemeModule = {
  id: 'haveli',
  className: 'theme-haveli',
  Intro: HaveliIntro,
  Hero: HaveliHero,
  sections: { couple: HaveliWalk, events: HaveliBanners, gallery: HaveliPolaroids },
  Divider: HaveliDivider,
  Frame: HaveliFrame,
  Flourish: LotusFlourish,
  particles: 'marigold',
  particleIntensity: 0.7,
  themeColor: '#1d2545',
};

export default haveli;
