import '@fontsource/gloock/400.css';
import '@fontsource/instrument-sans/400.css';
import '@fontsource/instrument-sans/400-italic.css';
import '@fontsource/instrument-sans/500.css';
import '@fontsource/instrument-sans/600.css';
import '@fontsource/instrument-sans/700.css';
import '@fontsource/pinyon-script/400.css';
import './gulaab.css';
import type { ThemeModule } from '../../experience/context';
import { RosebudFlourish, SprigDivider } from './art';
import { GulaabEvents } from './Events';
import { GulaabFrame } from './Frame';
import { GulaabGallery } from './Gallery';
import { GulaabHero } from './Hero';
import { GulaabIntro } from './Intro';
import { GulaabStory } from './Story';

function GulaabDivider({ index }: { index: number }) {
  return (
    <div className="gl-div" data-first={index === 0 ? 'true' : undefined} aria-hidden>
      <SprigDivider className="gl-div-svg" />
    </div>
  );
}

const gulaab: ThemeModule = {
  id: 'gulaab',
  className: 'theme-gulaab',
  Intro: GulaabIntro,
  Hero: GulaabHero,
  sections: { events: GulaabEvents, gallery: GulaabGallery, story: GulaabStory },
  Divider: GulaabDivider,
  Frame: GulaabFrame,
  Flourish: RosebudFlourish,
  particles: 'rose',
  particleIntensity: 0.8,
  themeColor: '#9c2f45',
};

export default gulaab;
