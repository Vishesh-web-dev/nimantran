import { useMemo, useRef } from 'react';
import { chimes, whoosh } from '../../engine/audio';
import { gsap, prefersReducedMotion, useGSAP } from '../../engine/gsap';
import { particleBus } from '../../engine/particles';
import { useExperience, type IntroProps } from '../../experience/context';
import { archPath } from '../../ornaments/arch';
import { Crescent } from '../../ornaments/symbols';
import { Fanoos, LightStar, Mihrab, NoorDefs } from './art';

const CART_W = 300;
const CART_H = 450;
const CART = archPath(CART_W - 8, CART_H - 8, { x: 4, y: 4, spring: 250 });
const CART_IN = archPath(CART_W - 26, CART_H - 26, { x: 13, y: 13, spring: 243 });

function gridFor(w: number, h: number) {
  const tile = w < 700 ? w / 7 : Math.max(112, Math.min(150, w / 12));
  let cols = Math.ceil(w / tile - 0.02);
  let rows = Math.ceil(h / tile - 0.02);
  if (cols % 2 === 0) cols++;
  if (rows % 2 === 0) rows++;
  return { tile, cols, rows };
}

const LAMPS = [
  { x: 9, chain: 70, w: 15 },
  { x: 29, chain: 24, w: 13 },
  { x: 71, chain: 44, w: 13 },
  { x: 91, chain: 120, w: 15 },
];
const STARS = [
  { x: 14, y: 52, s: 70 },
  { x: 86, y: 46, s: 84 },
  { x: 26, y: 70, s: 54 },
  { x: 76, y: 68, s: 60 },
];

export function NoorIntro({ onBegin, onReveal, onDone }: IntroProps) {
  const { t, content, guest, names, joiner } = useExperience();
  const root = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  const grid = useMemo(() => gridFor(window.innerWidth, window.innerHeight), []);

  const { contextSafe } = useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const q = gsap.utils.selector(root);
      gsap.set(q('.nr-scene'), { scale: 1.1 });
      gsap
        .timeline({ delay: 0.15 })
        .from(q('.nr-tile'), { scale: 0.5, autoAlpha: 0, duration: 1.1, ease: 'silk', stagger: { amount: 1.1, from: 'center', grid: [grid.rows, grid.cols] } }, 0)
        .from(q('.nr-cartouche'), { autoAlpha: 0, y: 26, scale: 0.96, duration: 1.4, ease: 'ceremony' }, 0.5)
        .from(q('.nr-cart-copy > :not(.nr-open)'), { y: 18, autoAlpha: 0, stagger: 0.12, duration: 1 }, 0.9)
        .from(q('.nr-open'), { y: 16, autoAlpha: 0, duration: 0.9 }, 1.5);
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
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight * 0.5;
    const tl = gsap.timeline();
    tl.add(() => whoosh(1.7, 0.07), 0)
      .to(q('.nr-cartouche'), { autoAlpha: 0, scale: 0.9, y: -10, duration: 0.65, ease: 'power2.in' }, 0)
      .to(
        q('.nr-tile'),
        {
          scale: 1.7,
          rotate: () => gsap.utils.random(-50, 50),
          autoAlpha: 0,
          duration: 1,
          ease: 'power2.in',
          stagger: { amount: 1.25, from: 'center', grid: [grid.rows, grid.cols] },
        },
        0.2,
      )
      .to(q('.nr-veil'), { autoAlpha: 0, duration: 1.8, ease: 'power1.inOut' }, 0.2)
      .to(q('.nr-scene'), { scale: 1, duration: 3, ease: 'ceremony' }, 0.1)
      .fromTo(q('.nr-pivot'), { rotation: 16, y: -30 }, { rotation: 0, y: 0, duration: 2.6, ease: 'elastic.out(1, 0.32)', stagger: 0.09 }, 0.55)
      .to(q('.nr-intro-star'), { autoAlpha: 1, scale: 1, duration: 1.4, stagger: 0.18, ease: 'silk' }, 1.1)
      .add(() => {
        chimes(5, 988);
        particleBus.burst(cx, cy, 90);
      }, 1.1)
      .to(q('.nr-scene'), { scale: 1.28, duration: 1.7, ease: 'power2.in' }, 2.5)
      .add(onReveal, 3.1)
      .to(root.current, { autoAlpha: 0, duration: 1, ease: 'power1.out' }, 3.25)
      .add(onDone);
  });

  const general = content.kind === 'general' && content.title;
  const title = general ? content.title : `${names[0]} ${joiner} ${names[1]}`;

  return (
    <div className="intro nr-intro" ref={root} role="dialog" aria-label={t('Invitation cover')}>
      <NoorDefs />
      <div className="nr-scene" aria-hidden>
        <div className="nr-sky" />
        <div className="nr-wall-glow" />
        {STARS.map((s, i) => (
          <LightStar key={i} className="nr-intro-star" size={s.s} style={{ left: `${s.x}%`, top: `${s.y}%` }} />
        ))}
        <Mihrab className="nr-mihrab" />
        <div className="nr-pool">
          <Mihrab className="nr-mihrab-ref" lamp={false} />
          <div className="nr-ripple" />
        </div>
        {LAMPS.map((l, i) => (
          <div className="nr-lamp-slot" key={i} style={{ left: `${l.x}%`, width: `clamp(${l.w * 2.6}px, ${l.w}vw, ${l.w * 5}px)` }}>
            <div className="nr-pivot">
              <div className="nr-lamp-sway" style={{ animationDelay: `${-i * 1.3}s` }}>
                <Fanoos chain={l.chain} className="nr-lamp" />
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="nr-veil" />
      <div className="nr-jaali" aria-hidden style={{ gridTemplateColumns: `repeat(${grid.cols}, ${grid.tile}px)`, gridTemplateRows: `repeat(${grid.rows}, ${grid.tile}px)` }}>
        {Array.from({ length: grid.cols * grid.rows }, (_, i) => (
          <svg key={i} className="nr-tile" viewBox="0 0 100 100">
            <use href="#nr-tile" />
          </svg>
        ))}
      </div>
      <div className="nr-vignette" aria-hidden />
      <div className="nr-cartouche">
        <svg className="nr-cart-bg" viewBox={`0 0 ${CART_W} ${CART_H}`} aria-hidden focusable="false">
          <path d={CART} fill="#0d3b31" stroke="url(#nr-gold)" strokeWidth="2.4" />
          <path d={CART_IN} fill="none" stroke="#b8924a" strokeWidth="1" opacity=".8" />
        </svg>
        <div className="nr-cart-copy">
          <Crescent className="nr-cart-mark" />
          <p className="nr-dear">{guest ? t('Dear {name},', { name: guest.name }) : t('You are invited')}</p>
          <p className="nr-intro-sub">{general ? t('to celebrate') : t('to the wedding of')}</p>
          <h1 className="nr-intro-names">{title}</h1>
          <button type="button" className="nr-open intro-tap" onClick={open}>
            {t('Step inside')}
          </button>
        </div>
      </div>
    </div>
  );
}
