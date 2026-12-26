import { useMemo, useRef } from 'react';
import { chimes, whoosh } from '../../engine/audio';
import { gsap, prefersReducedMotion, useGSAP } from '../../engine/gsap';
import { useExperience, type IntroProps } from '../../experience/context';
import { Lantern, Moon, rng, SKY_FAR, SKY_NEAR, Silhouette } from './art';

/** Constellation around the names: [x, y] in a 400 × 440 box. */
const PTS: Array<[number, number]> = [
  [36, 200], [68, 122], [130, 66], [202, 40], [272, 64], [334, 122], [366, 196], [332, 326], [200, 398], [70, 330],
];
const LINKS: Array<[number, number]> = [
  [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 0], [1, 3], [3, 5],
];
const DUST: Array<[number, number, number]> = [
  [14, 96, 1.4], [388, 92, 1.6], [112, 20, 1.2], [300, 22, 1.4], [22, 300, 1.3], [384, 290, 1.5], [150, 430, 1.2], [260, 424, 1.3], [118, 236, 1], [290, 244, 1],
];

const cloud = (w: number, seed: number) => {
  const rand = rng(seed);
  let d = `M0 44`;
  let x = 0;
  while (x < w) {
    const seg = 40 + rand() * 50;
    d += `Q${x + seg * 0.3} ${10 + rand() * 18} ${x + seg * 0.62} ${22 + rand() * 8}T${x + seg} 38`;
    x += seg;
  }
  return `${d}V54H0Z`;
};
const CLOUD_A = cloud(560, 7);
const CLOUD_B = cloud(480, 21);
const CLOUD_C = cloud(620, 3);

export function ChandniIntro({ onBegin, onReveal, onDone }: IntroProps) {
  const { t, content, guest, names, joiner } = useExperience();
  const root = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  const stars = useMemo(() => {
    const rand = rng(11);
    return Array.from({ length: 96 }, (_, i) => ({
      x: rand() * 100,
      y: rand() * 100,
      s: 1 + rand() * (i % 9 === 0 ? 2.6 : 1.5),
      d: rand() * 5,
      t: 2.4 + rand() * 3.4,
      big: i % 9 === 0,
    }));
  }, []);
  const swarm = useMemo(() => {
    const rand = rng(5);
    return Array.from({ length: 34 }, (_, i) => {
      const depth = rand(); // 0 far … 1 near
      return { id: i, x: 2 + rand() * 96, depth, delay: rand() * 1.1, sway: 10 + rand() * 26, dur: 2.7 + (1 - depth) * 1.2 + rand() * 0.5 };
    });
  }, []);

  const { contextSafe } = useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const q = gsap.utils.selector(root);
      gsap.set(q('.cn-c-star'), { scale: 0, transformOrigin: '50% 50%' });
      gsap.set(q('.cn-c-line'), { drawSVG: 0 });
      gsap.set(q('.cn-i-names'), { autoAlpha: 0 });
      gsap.set(q('.cn-i-lanterns .cn-lantern'), { autoAlpha: 0 });
      gsap
        .timeline({ delay: 0.15 })
        .from(q('.cn-i-sky, .cn-i-stars'), { autoAlpha: 0, duration: 1.4 })
        .from(q('.cn-moon'), { autoAlpha: 0, scale: 0.9, duration: 2, ease: 'ceremony' }, 0.1)
        .from(q('.cn-i-skyline'), { yPercent: 30, autoAlpha: 0, duration: 1.4, stagger: 0.12, ease: 'ceremony' }, 0.2)
        .from(q('.cn-i-copy > *'), { y: 20, autoAlpha: 0, stagger: 0.14, duration: 1 }, 0.7)
        .from(q('.cn-i-main'), { y: 24, autoAlpha: 0, duration: 1.1 }, 0.9)
        .from(q('.cn-open'), { y: 18, autoAlpha: 0, duration: 0.9 }, 1.2);
    },
    { scope: root },
  );

  const open = contextSafe(() => {
    if (started.current) return;
    started.current = true;
    onBegin();
    const el = root.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      onReveal();
      gsap.to(el, { autoAlpha: 0, duration: 0.6, onComplete: onDone });
      return;
    }
    const q = gsap.utils.selector(el);
    const H = window.innerHeight;
    chimes(4, 988);
    const tl = gsap.timeline();

    // 1 · the lantern is lit
    tl.add(() => el.querySelector('.cn-i-main .cn-lantern')?.classList.add('is-lit'), 0)
      .to(q('.cn-open, .cn-i-copy'), { autoAlpha: 0, y: -14, duration: 0.55, ease: 'power2.in' }, 0)
      .fromTo(q('.cn-i-main .cn-lantern-glow'), { scale: 0.7 }, { keyframes: { scale: [1.5, 1.15, 1.7, 1.3, 1.9], opacity: [1, 0.7, 1, 0.8, 1] }, duration: 1.1, ease: 'none' }, 0)
      // 2 · it lifts off, the sky fills with lanterns
      .add(() => whoosh(2.8, 0.09), 0.55)
      .to(q('.cn-i-main'), { y: -H * 1.05, scale: 1.5, duration: 3.1, ease: 'sine.in' }, 0.8)
      .to(q('.cn-i-main'), { x: 14, duration: 1.3, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 0.8)
      .to(q('.cn-i-warm'), { opacity: 1, duration: 1.2 }, 0.2);
    el.querySelectorAll<HTMLElement>('.cn-i-lanterns .cn-lantern').forEach((l, i) => {
      const cfg = swarm[i]!;
      const start = 0.55 + cfg.delay;
      tl.fromTo(l, { y: 0 }, { y: -(H * 1.5 + 80 + cfg.depth * 120), duration: cfg.dur, ease: 'sine.in' }, start)
        .fromTo(l, { autoAlpha: 0 }, { autoAlpha: 0.35 + cfg.depth * 0.65, duration: 0.5 }, start)
        .fromTo(l, { x: -cfg.sway }, { x: cfg.sway, duration: cfg.dur / 2, ease: 'sine.inOut', yoyo: true, repeat: 1 }, start);
    });
    // 3 · camera tilts up through the clouds toward the moon
    const tilt = { duration: 3.3, ease: 'power2.inOut' } as const;
    tl.to(q('.cn-i-stars'), { y: H * 0.1, ...tilt }, 0.6)
      .to(q('.cn-i-moonwrap'), { y: H * 0.075, scale: 1.1, ...tilt }, 0.6)
      .to(q('.cn-i-clouds-b'), { y: H * 0.26, ...tilt }, 0.6)
      .to(q('.cn-i-clouds-f'), { y: H * 0.5, ...tilt }, 0.6)
      .to(q('.cn-i-skyline-far'), { y: H * 0.42, ...tilt }, 0.6)
      .to(q('.cn-i-skyline-near'), { y: H * 0.62, ...tilt }, 0.6)
      // 4 · the names form as a constellation
      .add(() => chimes(5, 1318), 2.35)
      .set(q('.cn-i-names'), { autoAlpha: 1 }, 2.3)
      .to(q('.cn-c-star'), { scale: 1, duration: 0.7, ease: 'back.out(3)', stagger: 0.07 }, 2.3)
      .to(q('.cn-c-line'), { drawSVG: '100%', duration: 0.7, ease: 'power1.inOut', stagger: 0.07 }, 2.75)
      .fromTo(q('.cn-c-dust'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8, stagger: 0.05 }, 2.6)
      .fromTo(q('.cn-i-text > *'), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.12 }, 3.35)
      // 5 · the page begins underneath, the sky dissolves
      .to(q('.cn-i-names'), { autoAlpha: 0, scale: 1.04, duration: 0.55, ease: 'power1.in' }, 4.05)
      .add(onReveal, 4.3)
      .to(el, { autoAlpha: 0, duration: 0.9, ease: 'power1.inOut' }, 4.4)
      .add(onDone, 5.35);
  });

  const general = content.kind === 'general' && content.title;
  const title = general ? content.title : `${names[0]} ${joiner} ${names[1]}`;

  return (
    <div className="intro cn-intro" ref={root} role="dialog" aria-label={t('Invitation cover')}>
      <div className="cn-i-sky" />
      <div className="cn-i-layer cn-i-stars" aria-hidden>
        {stars.map((s, i) => (
          <i key={i} className={s.big ? 'is-big' : undefined} style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, animationDelay: `${-s.d}s`, animationDuration: `${s.t}s` }} />
        ))}
      </div>
      <div className="cn-i-layer cn-i-moonwrap" aria-hidden>
        <Moon />
      </div>
      <div className="cn-i-layer cn-i-clouds cn-i-clouds-b" aria-hidden>
        <svg className="cn-cloud" style={{ top: '14%', left: '-10%', width: '90vw', animationDuration: '70s' }} viewBox="0 0 560 54" preserveAspectRatio="none"><path d={CLOUD_A} /></svg>
        <svg className="cn-cloud" style={{ top: '30%', right: '-18%', width: '80vw', animationDuration: '90s', animationDirection: 'alternate-reverse' }} viewBox="0 0 480 54" preserveAspectRatio="none"><path d={CLOUD_B} /></svg>
        <svg className="cn-cloud" style={{ top: '-22%', left: '8%', width: '100vw', animationDuration: '80s' }} viewBox="0 0 620 54" preserveAspectRatio="none"><path d={CLOUD_C} /></svg>
      </div>
      <div className="cn-i-layer cn-i-clouds cn-i-clouds-f" aria-hidden>
        <svg className="cn-cloud is-front" style={{ top: '27%', left: '-30%', width: '120vw', animationDuration: '60s' }} viewBox="0 0 620 54" preserveAspectRatio="none"><path d={CLOUD_C} /></svg>
        <svg className="cn-cloud is-front" style={{ top: '-12%', right: '-30%', width: '110vw', animationDuration: '75s', animationDirection: 'alternate-reverse' }} viewBox="0 0 560 54" preserveAspectRatio="none"><path d={CLOUD_A} /></svg>
        <svg className="cn-cloud is-front" style={{ top: '-40%', left: '-20%', width: '120vw', animationDuration: '65s' }} viewBox="0 0 480 54" preserveAspectRatio="none"><path d={CLOUD_B} /></svg>
      </div>
      <div className="cn-i-warm" aria-hidden />
      <div className="cn-i-layer cn-i-skyline cn-i-skyline-far" aria-hidden>
        <Silhouette d={SKY_FAR} className="cn-i-sil" />
      </div>
      <div className="cn-i-layer cn-i-skyline cn-i-skyline-near" aria-hidden>
        <Silhouette d={SKY_NEAR} className="cn-i-sil" />
      </div>
      <div className="cn-i-lanterns" aria-hidden>
        {swarm.map((s) => (
          <Lantern key={s.id} className="is-lit" style={{ left: `${s.x}%`, ['--s' as string]: 0.3 + s.depth * 0.8 }} />
        ))}
      </div>
      <div className="cn-i-copy">
        <p className="cn-i-dear">{guest ? t('Dear {name},', { name: guest.name }) : t('You are invited')}</p>
        <p className="cn-i-couple">{title}</p>
        <p className="cn-i-sub">{general ? t('invites you to a night under the stars') : t('invite you to a night under the stars')}</p>
      </div>
      <div className="cn-i-main" aria-hidden>
        <Lantern />
      </div>
      <button type="button" className="cn-open intro-tap" onClick={open}>
        <span className="cn-open-ring" aria-hidden />
        {t('Light a lantern')}
      </button>
      <div className="cn-i-names">
        <div className="cn-i-const">
          <svg viewBox="0 0 400 440" aria-hidden focusable="false">
            {DUST.map(([x, y, rad], i) => (
              <circle key={i} className="cn-c-dust" cx={x} cy={y} r={rad} fill="#f3ead3" opacity="0.8" />
            ))}
            {LINKS.map(([a, b], i) => (
              <path key={i} className="cn-c-line" d={`M${PTS[a]![0]} ${PTS[a]![1]}L${PTS[b]![0]} ${PTS[b]![1]}`} fill="none" stroke="#e8cf9a" strokeWidth="1.2" strokeLinecap="round" opacity="0.85" />
            ))}
            {PTS.map(([x, y], i) => (
              <g key={i} transform={`translate(${x} ${y})`}>
                <g className="cn-c-star">
                  <circle r="11" fill="#f1c97a" opacity="0.22" />
                  <path d={`M0-${i % 3 === 0 ? 10 : 7.5}C.9-2.6 2.6-.9 ${i % 3 === 0 ? 10 : 7.5} 0 2.6.9.9 2.6 0 ${i % 3 === 0 ? 10 : 7.5} -.9 2.6-2.6.9-${i % 3 === 0 ? 10 : 7.5} 0-2.6-.9-.9-2.6 0-${i % 3 === 0 ? 10 : 7.5}Z`} fill="#fff3d2" />
                </g>
              </g>
            ))}
          </svg>
          <div className="cn-i-text">
            {general ? (
              <h1 className="cn-i-title">{content.title}</h1>
            ) : (
              <h1 className="cn-i-title" aria-label={title}>
                <span>{names[0]}</span>
                <em>{joiner}</em>
                <span>{names[1]}</span>
              </h1>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
