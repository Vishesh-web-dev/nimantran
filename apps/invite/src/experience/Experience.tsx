import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { SectionKey } from '@nimantran/shared';
import { music, unlockAudio } from '../engine/audio';
import { choreograph } from '../engine/choreography';
import { ScrollTrigger, useGSAP } from '../engine/gsap';
import { SmoothScroll, useScroll } from '../engine/SmoothScroll';
import { DEFAULT_SECTIONS } from '../sections';
import { loadGujaratiFonts } from '../i18n/fonts';
import { accentVars, buildExperience, musicSource, type BuildInput } from './build';
import { ExperienceProvider, ThemeProvider, type ThemeModule } from './context';
import { MusicButton } from './MusicButton';
import { ParticleLayer } from './ParticleLayer';

export interface ExperienceProps {
  input: Omit<BuildInput, 'opened'>;
  theme: ThemeModule;
  skipIntro?: boolean;
  scrollTo?: SectionKey | null;
}

export function Experience({ input, theme, skipIntro = false, scrollTo = null }: ExperienceProps) {
  const [introGone, setIntroGone] = useState(skipIntro);
  const [revealed, setRevealed] = useState(skipIntro);
  const rootRef = useRef<HTMLDivElement>(null);
  const { content, mode } = input;

  const data = useMemo(() => buildExperience({ ...input, opened: revealed }), [input, revealed]);
  const { lang } = data;

  // Language on <html> drives line breaking, hyphenation and the Gujarati type rules.
  useEffect(() => {
    document.documentElement.lang = lang === 'gu' ? 'gu' : 'en';
    if (lang === 'gu') loadGujaratiFonts();
  }, [lang]);

  // Music source follows the content; playback starts from the intro's tap.
  useEffect(() => {
    music.load(musicSource(content), content.music.title || data.t(defaultTrackTitle(content.music.preset)));
  }, [content.music.enabled, content.music.custom?.url, content.music.preset, content.music.title, lang]);
  useEffect(() => () => music.stop(true), []);

  // Browser chrome + title on real pages.
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.themeColor);
    if (mode !== 'preview') {
      const [a, b] = data.names;
      const c = data.content;
      document.title = c.seo.title || (c.kind === 'general' && c.title ? c.title : `${a} & ${b} · ${data.t('Wedding invitation')}`);
    }
  }, [theme.themeColor, mode, data]);

  const onBegin = useCallback(() => {
    unlockAudio();
    music.play();
  }, []);
  const onReveal = useCallback(() => setRevealed(true), []);
  const onDone = useCallback(() => {
    setRevealed(true);
    setIntroGone(true);
  }, []);

  // Section choreography. Live pages split text into lines; the editor preview
  // keeps text nodes intact (React edits them on every keystroke).
  useGSAP(
    () => {
      if (!rootRef.current) return;
      choreograph(rootRef.current, { split: mode !== 'preview', lang });
    },
    { scope: rootRef, dependencies: [theme.id, lang] },
  );

  // Content edits in the preview change heights: re-measure the triggers.
  useEffect(() => {
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 120);
    return () => window.clearTimeout(id);
  }, [content]);

  const order = content.sections.order.filter((k) => data.shows(k) && !theme.absorbed?.includes(k));
  const { Hero, Intro, Divider } = theme;

  return (
    <ThemeProvider value={theme}>
      <ExperienceProvider value={data}>
        <SmoothScroll locked={!introGone}>
          <div ref={rootRef} className={`exp ${theme.className}`} style={accentVars(content) as CSSProperties} data-mode={mode}>
            <Hero />
            <main>
              {order.map((key, i) => {
                const Section = theme.sections?.[key] ?? DEFAULT_SECTIONS[key];
                return (
                  <Fragment key={key}>
                    <Divider index={i} />
                    <Section tone={i % 2 === 0 ? 'a' : 'b'} index={i} />
                  </Fragment>
                );
              })}
            </main>
            <ParticleLayer preset={theme.particles} intensity={theme.particleIntensity} active />
            <MusicButton visible={introGone} />
            {mode === 'preview' && <div className="preview-badge" lang="en">Preview · changes save automatically</div>}
            <ScrollToSection target={scrollTo} ready={introGone} />
          </div>
          {!introGone && <Intro onBegin={onBegin} onReveal={onReveal} onDone={onDone} />}
        </SmoothScroll>
      </ExperienceProvider>
    </ThemeProvider>
  );
}

function ScrollToSection({ target, ready }: { target: SectionKey | null; ready: boolean }) {
  const scroll = useScroll();
  useEffect(() => {
    if (!target || !ready) return;
    const id = window.setTimeout(() => {
      const el = document.getElementById(`sec-${target}`);
      if (el) scroll.scrollTo(el, { offset: -20 });
    }, 250);
    return () => window.clearTimeout(id);
  }, [target, ready, scroll]);
  return null;
}

function defaultTrackTitle(preset: string): string {
  const names: Record<string, string> = {
    shehnai: 'Shehnai',
    santoor: 'Santoor',
    sitar: 'Sitar',
    flute: 'Bansuri',
    piano: 'Piano',
  };
  return names[preset] ?? 'Music';
}


