import { useRef, type CSSProperties } from 'react';
import { bell, chimes, whoosh } from '../../engine/audio';
import { gsap, prefersReducedMotion, useGSAP } from '../../engine/gsap';
import { particleBus } from '../../engine/particles';
import { useExperience, type IntroProps } from '../../experience/context';
import { JasmineString, Kolam, Kuthuvilakku, MangalamDefs, Thoranam } from './art';
import { ZARI_V } from './patterns';

const NOTES = [392, 440, 523, 587, 659];
const STRINGS = [
  { left: '4%', count: 14 },
  { left: '17%', count: 9 },
  { left: '31%', count: 18 },
  { left: '69%', count: 18 },
  { left: '83%', count: 9 },
  { left: '96%', count: 14 },
];

export function MangalamIntro({ onBegin, onReveal, onDone }: IntroProps) {
  const { t, content, guest, names, joiner } = useExperience();
  const root = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  const idle = useRef<gsap.core.Timeline | null>(null);

  const { contextSafe } = useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      if (prefersReducedMotion()) return;
      gsap.set(q('.mg-flame'), { scale: 0, transformOrigin: '50% 100%' });
      gsap.set(q('.mg-wick-glow'), { opacity: 0, scale: 0.4, transformOrigin: '50% 50%' });
      gsap.set(q('.mg-petal'), { opacity: 0 });
      gsap.set(q('.mg-jas'), { yPercent: -112 });
      gsap.set(q('.mg-cur-l'), { xPercent: -101 });
      gsap.set(q('.mg-cur-r'), { xPercent: 101 });
      idle.current = gsap
        .timeline({ delay: 0.15 })
        .from(q('.mg-floor'), { autoAlpha: 0, duration: 0.8 }, 0)
        .from(q('.mg-intro-thoranam'), { y: -80, autoAlpha: 0, duration: 1.3, ease: 'ceremony' }, 0.1)
        .from(q('.mg-dot'), { scale: 0, transformOrigin: '50% 50%', duration: 0.5, stagger: { each: 0.012, from: 'center' } }, 0.25)
        .from(q('.mg-kl'), { drawSVG: 0, duration: 1.1, stagger: 0.03, ease: 'power1.inOut' }, 0.7)
        .from(q('.mg-lamp'), { y: 24, autoAlpha: 0, duration: 1.3, ease: 'ceremony' }, 1.2)
        .from(q('.mg-intro-copy > *'), { y: 22, autoAlpha: 0, stagger: 0.12, duration: 1 }, 0.7)
        .from(q('.mg-open'), { y: 20, autoAlpha: 0, duration: 0.9 }, 1.9);
    },
    { scope: root },
  );

  const open = contextSafe(() => {
    if (started.current) return;
    started.current = true;
    onBegin();
    const q = gsap.utils.selector(root);
    if (prefersReducedMotion()) {
      onReveal();
      gsap.to(root.current, { autoAlpha: 0, duration: 0.6, onComplete: onDone });
      return;
    }
    idle.current?.progress(1);
    const flames = q('.mg-flame');
    const glows = q('.mg-wick-glow');
    const tl = gsap.timeline();
    tl.to(q('.mg-open'), { autoAlpha: 0, y: 12, duration: 0.4, ease: 'power2.in' }, 0)
      .to(q('.mg-warm'), { opacity: 1, duration: 3 }, 0.2)
      .to(q('.mg-ambient'), { opacity: 0.95, duration: 2.2 }, 0.3);
    NOTES.forEach((freq, i) => {
      const t = 0.15 + i * 0.42;
      tl.add(() => bell(freq, 0.2), t)
        .fromTo(flames[i]!, { scale: 0 }, { scale: 1, duration: 0.55, ease: 'back.out(2.6)' }, t)
        .to(glows[i]!, { opacity: 1, scale: 1, duration: 0.8 }, t)
        .add(() => {
          gsap.to(flames[i]!, { scaleY: 1.1, scaleX: 0.92, skewX: i % 2 ? 3 : -3, duration: 0.28 + i * 0.04, yoyo: true, repeat: -1, ease: 'sine.inOut' });
          gsap.to(glows[i]!, { opacity: 0.78, duration: 0.5 + i * 0.07, yoyo: true, repeat: -1, ease: 'sine.inOut' });
        }, t + 0.6);
    });
    tl.to(q('.mg-petal'), { opacity: 0.9, duration: 0.6, stagger: 0.055 }, 0.5)
      .to(q('.mg-jas'), { yPercent: 0, duration: 1.5, stagger: 0.1, ease: 'elastic.out(1, 0.55)' }, 1.5)
      .add(() => particleBus.burst(window.innerWidth / 2, window.innerHeight * 0.3, 70), 1.7)
      // Silk curtains sweep shut over the lit lamp, then part on the page.
      .add(() => whoosh(1.3, 0.12), 2.55)
      .to(q('.mg-cur-l'), { xPercent: 0, duration: 0.85, ease: 'power3.inOut' }, 2.7)
      .to(q('.mg-cur-r'), { xPercent: 0, duration: 0.85, ease: 'power3.inOut' }, 2.7)
      .set(q('.mg-floor, .mg-scene, .mg-intro-copy, .mg-jas, .mg-intro-thoranam'), { autoAlpha: 0 }, 3.56)
      .add(onReveal, 3.58)
      .add(() => chimes(5, 988), 3.7)
      .to(q('.mg-cur-l'), { xPercent: -101, duration: 1.25, ease: 'ceremony' }, 3.72)
      .to(q('.mg-cur-r'), { xPercent: 101, duration: 1.25, ease: 'ceremony' }, 3.72)
      .to(root.current, { autoAlpha: 0, duration: 0.2 }, 5.0)
      .add(onDone);
  });

  const title = content.kind === 'general' && content.title ? content.title : `${names[0]} ${joiner} ${names[1]}`;

  return (
    <div className="intro mg-intro" ref={root} role="dialog" aria-label={t('Invitation cover')} style={{ '--mg-zari-v': ZARI_V } as CSSProperties}>
      <MangalamDefs />
      <div className="mg-floor" />
      <div className="mg-warm" />
      <Thoranam className="mg-intro-thoranam" width={900} />
      <div className="mg-jasrow" aria-hidden>
        {STRINGS.map((s, i) => (
          <div className="mg-jas" key={i} style={{ left: s.left }}>
            <JasmineString count={s.count} />
          </div>
        ))}
      </div>
      <div className="mg-intro-copy">
        <p className="mg-dear">{guest ? t('Dear {name},', { name: guest.name }) : t('You are warmly invited')}</p>
        <p className="mg-intro-sub">{content.kind === 'general' ? t('to celebrate') : t('to the wedding of')}</p>
        <h1 className="mg-intro-names">{title}</h1>
      </div>
      <div className="mg-scene" aria-hidden>
        <svg viewBox="0 60 400 545" className="mg-scene-svg">
          <g transform="translate(200 404)">
            <Kolam />
          </g>
          <Kuthuvilakku />
        </svg>
      </div>
      <button type="button" className="mg-open intro-tap" onClick={open}>
        <span className="mg-open-ring" aria-hidden />
        {t('Light the lamp')}
      </button>
      <div className="mg-cur mg-cur-l" aria-hidden>
        <i />
      </div>
      <div className="mg-cur mg-cur-r" aria-hidden>
        <i />
      </div>
    </div>
  );
}
