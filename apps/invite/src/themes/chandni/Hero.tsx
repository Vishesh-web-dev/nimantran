import { dateParts } from '@nimantran/shared';
import { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '../../engine/gsap';
import { useExperience } from '../../experience/context';
import { Img } from '../../lib/media';
import { HERO_PALACE, HILLS_FAR, HILLS_FRONT, HILLS_MID, Lantern, Moon, MoonPhase, moonPhaseName, moonPhaseOf, SKY_FAR, Silhouette, Sparkle, TREES } from './art';
import { ChandniFrame } from './Frame';

const DRIFTERS = [
  { x: 8, s: 0.55, dur: 38, delay: -6, sway: 7 },
  { x: 22, s: 0.9, dur: 30, delay: -19, sway: 9 },
  { x: 41, s: 0.45, dur: 44, delay: -28, sway: 6 },
  { x: 63, s: 0.75, dur: 34, delay: -11, sway: 8 },
  { x: 78, s: 0.5, dur: 41, delay: -33, sway: 7 },
  { x: 91, s: 0.85, dur: 29, delay: -3, sway: 10 },
];

/** Hero art for couples without a photo: a crescent over a palace skyline. */
export function NightArt() {
  return (
    <div className="cn-art">
      <svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" aria-hidden focusable="false">
        <path d="M120 30a58 58 0 1 0 42 92A47 47 0 1 1 120 30z" fill="#f3ead3" />
        <path d="m150 52 4.4 10.3 11.2.9-8.5 7.3 2.6 11-9.7-5.9-9.7 5.9 2.6-11-8.5-7.3 11.2-.9z" fill="#f3ead3" />
        {[[40, 40], [66, 22], [28, 92], [170, 150], [20, 140]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i % 2 ? 1.1 : 1.7} fill="#f3ead3" opacity="0.85" />
        ))}
      </svg>
      <Silhouette d={SKY_FAR} className="cn-art-city" />
    </div>
  );
}

export function ChandniHero() {
  const { t, lang, content, names, joiner, opened, main, mode } = useExperience();
  const root = useRef<HTMLElement>(null);
  const general = content.kind === 'general' && content.title;
  const parts = main?.date ? dateParts(main.date, lang) : null;
  const phase = main?.date ? moonPhaseOf(main.date) : null;
  const city = main?.address ? main.address.split(',').map((s) => s.trim()).filter(Boolean).slice(-2, -1)[0] ?? '' : '';
  const place = city || main?.venueName || '';

  // Lantern drift is CSS; pause it while the hero is off screen.
  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => el.setAttribute('data-paused', String(!e?.isIntersecting)));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const q = gsap.utils.selector(root);
      if (!opened) {
        gsap.set(q('.cn-h-fade, .cn-name, .cn-weds, .cn-h-lanterns, .cn-h-photo, .cn-h-moonwrap .cn-moon'), { autoAlpha: 0 });
        gsap.set(q('.cn-h-layer'), { yPercent: 35 });
        return;
      }
      const tl = gsap.timeline({ defaults: { ease: 'silk' } });
      tl.to(q('.cn-h-moonwrap .cn-moon'), { autoAlpha: 1, duration: 2.4, ease: 'ceremony' }, 0)
        .from(q('.cn-h-moonwrap .cn-moon'), { scale: 0.8, y: 30, duration: 2.6, ease: 'ceremony' }, 0)
        .to(q('.cn-h-layer'), { yPercent: 0, duration: 2, ease: 'ceremony', stagger: 0.14 }, 0)
        .fromTo(q('.cn-h-photo'), { autoAlpha: 0, scale: 0.84 }, { autoAlpha: 1, scale: 1, duration: 1.7, ease: 'ceremony' }, 0.25)
        .from(q('.cn-h-photo img, .cn-h-photo video, .cn-h-photo .cn-art'), { scale: 1.25, duration: 2.4 }, 0.25)
        .to(q('.cn-h-fade'), { autoAlpha: 1, duration: 1.2, stagger: 0.14 }, 0.7)
        .fromTo(q('.cn-name'), { autoAlpha: 0, y: 36, clipPath: 'inset(0 0 100% 0)' }, { autoAlpha: 1, y: 0, clipPath: 'inset(-12% -6% -12% -6%)', duration: 1.5, stagger: 0.28, ease: 'ceremony' }, 0.8)
        .fromTo(q('.cn-weds'), { autoAlpha: 0, scale: 0.7 }, { autoAlpha: 1, scale: 1, duration: 1.1, ease: 'back.out(2)' }, 1.3)
        .to(q('.cn-h-lanterns'), { autoAlpha: 1, duration: 2.2 }, 1.4);

      const st = { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } as const;
      gsap.to(q('.cn-h-moonwrap'), { y: 150, ease: 'none', scrollTrigger: st });
      gsap.to(q('.cn-h-l1'), { y: 90, ease: 'none', scrollTrigger: st });
      gsap.to(q('.cn-h-l2'), { y: 62, ease: 'none', scrollTrigger: st });
      gsap.to(q('.cn-h-l3'), { y: 34, ease: 'none', scrollTrigger: st });
      gsap.to(q('.cn-h-lanterns'), { y: -60, ease: 'none', scrollTrigger: st });
    },
    { scope: root, dependencies: [opened], revertOnUpdate: true },
  );

  const photo = content.hero.image;
  return (
    <header className="cn-hero" ref={root} id="top" data-paused="false">
      <div className="cn-h-sky" aria-hidden />
      <div className="cn-h-moonwrap" aria-hidden>
        <Moon />
      </div>
      <div className="cn-h-lanterns" aria-hidden>
        {DRIFTERS.map((d, i) => (
          <span key={i} className="cn-drift" style={{ left: `${d.x}%`, animationDuration: `${d.dur}s`, animationDelay: `${d.delay}s`, ['--sway' as string]: `${d.sway}px`, ['--s' as string]: d.s }}>
            <Lantern className="is-lit" />
          </span>
        ))}
      </div>
      <div className="cn-h-layer cn-h-l1" aria-hidden><Silhouette d={HILLS_FAR} /></div>
      <div className="cn-h-layer cn-h-l2" aria-hidden><Silhouette d={HERO_PALACE} /></div>
      <div className="cn-h-layer cn-h-l3" aria-hidden><Silhouette d={HILLS_MID + TREES} /></div>
      <div className="cn-h-layer cn-h-l4" aria-hidden><Silhouette d={HILLS_FRONT} /></div>

      <div className="cn-hero-inner">
        <p className="cn-kicker cn-h-fade">{content.hero.kicker || t('Together with their families')}</p>
        <div className="cn-h-photo">
          <ChandniFrame shape="circle">
            {content.hero.video?.url && mode !== 'preview' ? (
              <video src={content.hero.video.url} poster={photo?.url} autoPlay muted loop playsInline aria-label={t('{a} and {b}', { a: names[0], b: names[1] })} />
            ) : photo?.url ? (
              <Img media={photo} alt={t('{a} and {b}', { a: names[0], b: names[1] })} eager />
            ) : (
              <NightArt />
            )}
          </ChandniFrame>
        </div>
        {general ? (
          <h1 className="cn-names cn-names-general">
            <span className="cn-name">{content.title}</span>
          </h1>
        ) : (
          <h1 className="cn-names" aria-label={`${names[0]} ${joiner} ${names[1]}`}>
            <span className="cn-name">{names[0]}</span>
            <span className="cn-weds">{joiner}</span>
            <span className="cn-name">{names[1]}</span>
          </h1>
        )}
        {content.hero.tagline && <p className="cn-tagline cn-h-fade">{content.hero.tagline}</p>}
        {parts && (
          <div className="cn-when cn-h-fade">
            {phase !== null && <MoonPhase phase={phase} className="cn-when-moon" />}
            <p className="cn-when-date">
              {parts.weekday}, {parts.day} {parts.month} {parts.year}
            </p>
            {phase !== null && (
              <p className="cn-when-phase">
                <Sparkle className="cn-when-spark" />
                {t('under a {phase}', { phase: t(moonPhaseName(phase)) })}
              </p>
            )}
            {place && <p className="cn-when-place">{place}</p>}
          </div>
        )}
      </div>
      <div className="cn-scroll cn-h-fade" aria-hidden>
        <span />
      </div>
    </header>
  );
}
