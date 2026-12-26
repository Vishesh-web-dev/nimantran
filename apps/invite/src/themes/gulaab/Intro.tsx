import { useMemo, useRef } from 'react';
import { dateParts } from '@nimantran/shared';
import { crack, whoosh } from '../../engine/audio';
import { gsap, prefersReducedMotion, useGSAP } from '../../engine/gsap';
import { particleBus } from '../../engine/particles';
import { useExperience, type IntroProps } from '../../experience/context';
import { Seal, SprigsLow, SprigsSide, SprigsTop } from './art';

/** Envelope geometry in a 700×500 box; every shape is a percent-polygon so it scales with the envelope. */
const W = 700;
const H = 500;

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

const pct = (x: number, y: number) => `${Math.round((x / W) * 1000) / 10}% ${Math.round((y / H) * 1000) / 10}%`;

/** Points along an edge with a small, seeded wobble pushed toward `inward` (the deckled edge of handmade paper). */
function edge(x1: number, y1: number, x2: number, y2: number, nx: number, ny: number, seed: number, amp = 2.6, step = 9): string[] {
  const r = rng(seed);
  const len = Math.hypot(x2 - x1, y2 - y1);
  const n = Math.max(2, Math.round(len / step));
  const out: string[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const j = (i === 0 || i === n ? 0.3 : r()) * amp;
    out.push(pct(x1 + (x2 - x1) * t + nx * j, y1 + (y2 - y1) * t + ny * j));
  }
  return out;
}

function buildShapes() {
  const poly = (pts: string[]) => `polygon(${pts.join(',')})`;
  const back = poly([
    ...edge(0, 0, W, 0, 0, 1, 11),
    ...edge(W, 0, W, H, -1, 0, 12),
    ...edge(W, H, 0, H, 0, -1, 13),
    ...edge(0, H, 0, 0, 1, 0, 14),
  ]);
  const left = poly([pct(0, 0), pct(W * 0.53, H * 0.555), ...edge(0, H, 0, 0, 1, 0, 21)]);
  const right = poly([pct(W, 0), ...edge(W, 0, W, H, -1, 0, 22), pct(W * 0.47, H * 0.555)]);
  const bottom = poly([pct(0, H), pct(W * 0.5, H * 0.5), pct(W, H), ...edge(W, H, 0, H, 0, -1, 23)]);
  const flap = poly([...edge(0, 0, W, 0, 0, 1, 31, 2.2), pct(W * 0.5, H * 0.6)]);
  return { back, left, right, bottom, flap };
}

export function GulaabIntro({ onBegin, onReveal, onDone }: IntroProps) {
  const { t, lang, content, guest, names, joiner, main } = useExperience();
  const root = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  const shapes = useMemo(buildShapes, []);

  const general = content.kind === 'general' && content.title;
  const mono = content.branding.monogram?.trim() || `${names[0].charAt(0)} ${joiner.trim().length > 2 ? '&' : joiner} ${names[1].charAt(0)}`.trim();
  const parts = main?.date ? dateParts(main.date, lang) : null;
  const family = guest && /\b(family|families|household|friends|team)\b|પરિવાર|કુટુંબ/i.test(guest.name);
  const to = guest ? (family ? t('To the {name}', { name: guest.name.replace(/^the\s+/i, '') }) : t('To {name}', { name: guest.name })) : t('To you, with love');

  const { contextSafe } = useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const q = gsap.utils.selector(root);
      gsap
        .timeline({ delay: 0.15 })
        .from(q('.gl-intro-bg'), { autoAlpha: 0, duration: 1 }, 0)
        .from(q('.gl-env'), { y: 120, rotate: 4, autoAlpha: 0, duration: 1.5, ease: 'ceremony' }, 0.1)
        .from(q('.gl-sprig'), { scale: 0.2, rotate: -12, autoAlpha: 0, transformOrigin: '50% 100%', duration: 1.5, stagger: 0.14, ease: 'back.out(1.4)' }, 0.55)
        .from(q('.gl-seal'), { scale: 0, rotate: -30, duration: 0.9, ease: 'back.out(2.2)' }, 1.15)
        .from(q('.gl-address'), { autoAlpha: 0, y: 10, duration: 0.9 }, 1.3)
        .from(q('.gl-intro-top > *'), { autoAlpha: 0, y: 16, duration: 1, stagger: 0.15 }, 0.5)
        .from(q('.gl-open'), { y: 24, autoAlpha: 0, duration: 0.9 }, 1.5);
      // The seal breathes while waiting for the tap.
      gsap.to(q('.gl-seal-wrap'), { scale: 1.045, duration: 1.4, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      gsap.to(q('.gl-sprig'), { rotate: 'random(-1.6, 1.6)', duration: 'random(3, 4.4)', ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: 0.3, transformOrigin: '50% 100%' });
    },
    { scope: root },
  );

  const open = contextSafe(() => {
    if (started.current) return;
    started.current = true;
    onBegin();
    const el = root.current;
    if (!el) return;
    const q = gsap.utils.selector(root);
    if (prefersReducedMotion()) {
      onReveal();
      gsap.to(el, { autoAlpha: 0, duration: 0.6, onComplete: onDone });
      return;
    }
    gsap.killTweensOf(q('.gl-seal-wrap, .gl-sprig'));

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const seal = q('.gl-seal')[0]!.getBoundingClientRect();
    const sealX = seal.left + seal.width / 2;
    const sealY = seal.top + seal.height / 2;
    const cardEl = q('.gl-card')[0]!;
    const card = cardEl.getBoundingClientRect();
    const env = q('.gl-env')[0]!.getBoundingClientRect();
    const rise = env.height * 0.6;
    const dx = vw / 2 - (card.left + card.width / 2);
    const dy = vh / 2 - (card.top + card.height / 2);
    const fill = Math.max(vw / card.width, vh / card.height) * 1.06;
    const drop = q('.gl-back, .gl-front, .gl-folds, .gl-flap, .gl-shadow, .gl-address, .gl-sprig');

    const tl = gsap.timeline();
    tl.add(() => {
      crack();
      particleBus.burst(sealX, sealY, 46);
    }, 0)
      .to(q('.gl-open'), { autoAlpha: 0, y: 18, duration: 0.45, ease: 'power2.in' }, 0)
      .to(q('.gl-address, .gl-intro-top'), { autoAlpha: 0, duration: 0.45 }, 0)
      .to(q('.gl-seal-wrap'), { scale: 1.1, duration: 0.14, ease: 'power2.out' }, 0)
      .to(q('.gl-half-l'), { x: -vw * 0.18, y: vh * 0.55, rotate: -140, autoAlpha: 0, duration: 1.25, ease: 'power2.in' }, 0.1)
      .to(q('.gl-half-r'), { x: vw * 0.2, y: vh * 0.62, rotate: 150, autoAlpha: 0, duration: 1.3, ease: 'power2.in' }, 0.1)
      .to(q('.gl-half-l'), { xPercent: -14, duration: 0.2, ease: 'power2.out' }, 0.1)
      .to(q('.gl-half-r'), { xPercent: 14, duration: 0.2, ease: 'power2.out' }, 0.1)
      .add(() => whoosh(1.1, 0.07), 0.5)
      .to(q('.gl-flap'), { rotateX: -180, duration: 1.15, ease: 'power2.inOut' }, 0.5)
      .set(q('.gl-flap'), { zIndex: 1 }, 0.85)
      .add(() => particleBus.burst(env.left + env.width / 2, env.top + env.height * 0.35, 70), 1.35)
      .to(cardEl, { y: -rise, duration: 1.15, ease: 'silk' }, 1.35)
      .set(cardEl, { zIndex: 10 }, 2.45)
      .to(cardEl, { x: dx, y: dy, scale: fill, duration: 1.35, ease: 'ceremony' }, 2.45)
      .to(drop, { y: vh * 0.75, rotate: (i) => (i % 2 ? 4 : -4), duration: 1.2, ease: 'power2.in', stagger: 0.03 }, 2.45)
      .to(q('.gl-card-in'), { autoAlpha: 0, duration: 0.5 }, 3.3)
      .add(onReveal, 3.45)
      .to(el, { autoAlpha: 0, duration: 0.9, ease: 'power1.out' }, 3.75)
      .add(onDone);
  });

  const title = general ? content.title : `${names[0]} ${/^(weds|સંગ)$/i.test(joiner.trim()) ? '&' : joiner} ${names[1]}`;

  return (
    <div className="intro gl-intro" ref={root} role="dialog" aria-label={t('Invitation envelope')}>
      <div className="gl-intro-bg" />
      <div className="gl-intro-top">
        <p className="gl-intro-title">{title}</p>
        <p className="gl-intro-sub">{general ? t('has sent you an invitation') : t('have sent you a letter')}</p>
      </div>
      <div className="gl-env">
        <div className="gl-shadow" />
        <SprigsTop className="gl-sprig gl-sp-top" />
        <SprigsSide className="gl-sprig gl-sp-side" />
        <SprigsLow className="gl-sprig gl-sp-low" />
        <div className="gl-back" style={{ clipPath: shapes.back }} />
        <div className="gl-card">
          <div className="gl-card-in">
            <p className="gl-card-k">{general ? t('You are invited to') : t('Together with their families')}</p>
            <p className="gl-card-n">{title}</p>
            {!general && <p className="gl-card-s">{t('are getting married')}</p>}
            {parts && (
              <p className="gl-card-d">
                {parts.day} · {parts.monthNum} · {parts.year}
              </p>
            )}
          </div>
        </div>
        <div className="gl-front gl-front-l" style={{ clipPath: shapes.left }} />
        <div className="gl-front gl-front-r" style={{ clipPath: shapes.right }} />
        <div className="gl-front gl-front-b" style={{ clipPath: shapes.bottom }} />
        <svg className="gl-folds" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden>
          <path d={`M0 0L${W * 0.53} ${H * 0.555}L0 ${H}`} />
          <path d={`M${W} 0L${W * 0.47} ${H * 0.555}L${W} ${H}`} />
          <path d={`M0 ${H}L${W * 0.5} ${H * 0.5}L${W} ${H}`} />
        </svg>
        <div className="gl-flap">
          <div className="gl-flap-out" style={{ clipPath: shapes.flap }} />
          <div className="gl-flap-in" style={{ clipPath: shapes.flap }} />
        </div>
        <p className="gl-address">{to}</p>
        <div className="gl-seal">
          <div className="gl-seal-wrap">
            <Seal className="gl-half gl-half-l" monogram={mono} />
            <Seal className="gl-half gl-half-r" monogram={mono} />
          </div>
        </div>
      </div>
      <button type="button" className="gl-open intro-tap" onClick={open}>
        <span className="gl-open-ring" aria-hidden />
        {t('Break the seal')}
      </button>
    </div>
  );
}
