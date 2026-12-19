import { dateParts } from '@nimantran/shared';
import { useRef, type CSSProperties } from 'react';
import { gsap, prefersReducedMotion, SplitText, useGSAP } from '../../engine/gsap';
import { useExperience } from '../../experience/context';
import { Img } from '../../lib/media';
import { Crescent } from '../../ornaments/symbols';
import { Fanoos, NoorDefs, starPath } from './art';
import { NoorFrame } from './Frame';

const LAMPS = [
  { x: '3%', chain: 150, w: 0.8 },
  { x: '15%', chain: 26, w: 0.72 },
  { x: '85%', chain: 40, w: 0.72 },
  { x: '97%', chain: 120, w: 0.8 },
];

export function NoorHero() {
  const { content, names, joiner, opened, main, mode } = useExperience();
  const root = useRef<HTMLElement>(null);
  const general = content.kind === 'general' && content.title;
  const parts = main?.date ? dateParts(main.date) : null;
  const city = main?.address ? main.address.split(',').map((s) => s.trim()).filter(Boolean).slice(-2, -1)[0] ?? '' : '';
  const place = (city || main?.venueName || '').replace(/\s*\d{5,6}$/, '');
  const bismillah = content.blessing.symbol === 'bismillah';
  const photo = content.hero.image;
  const label = `${names[0]} and ${names[1]}`;

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const q = gsap.utils.selector(root);
      if (!opened) {
        gsap.set(q('.nr-fade, .nr-name, .nr-weds, .nr-reflect'), { autoAlpha: 0 });
        gsap.set(q('.nr-pivot'), { yPercent: -112 });
        gsap.set(q('.nr-hero-arch'), { clipPath: 'inset(100% -6% -6% -6%)' });
        return;
      }
      const split = q('.nr-name').map((el) => SplitText.create(el, { type: 'chars', mask: 'chars' }));
      const tl = gsap.timeline({ defaults: { ease: 'silk' } });
      tl.to(q('.nr-pivot'), { yPercent: 0, duration: 2.2, ease: 'elastic.out(1, 0.45)', stagger: 0.1 }, 0)
        .to(q('.nr-hero-arch'), { clipPath: 'inset(-6% -6% -6% -6%)', duration: 1.9, ease: 'ceremony' }, 0.15)
        .from(q('.nr-hero-arch .nr-frame-img > *'), { scale: 1.3, duration: 2.6 }, 0.15)
        .to(q('.nr-fade'), { autoAlpha: 1, duration: 1.2, stagger: 0.14 }, 0.5)
        .to(q('.nr-reflect'), { autoAlpha: 0.34, duration: 2 }, 1.2)
        .set(q('.nr-name'), { autoAlpha: 1 }, 1)
        .from(split.flatMap((s) => s.chars), { yPercent: 110, rotate: 6, duration: 1.2, stagger: 0.05 }, 1)
        .fromTo(q('.nr-weds'), { autoAlpha: 0, scale: 0.5 }, { autoAlpha: 1, scale: 1, duration: 1.1, ease: 'back.out(2)' }, 1.4);
      gsap.to(q('.nr-hero-arch'), {
        yPercent: -4,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
      });
    },
    { scope: root, dependencies: [opened], revertOnUpdate: true },
  );

  const media = (still: boolean) =>
    !still && content.hero.video?.url && mode !== 'preview' ? (
      <video src={content.hero.video.url} poster={photo?.url} autoPlay muted loop playsInline aria-label={label} />
    ) : photo?.url ? (
      <Img media={photo} alt={still ? '' : label} eager />
    ) : (
      <div className="nr-hero-fallback">
        <svg viewBox="-60 -60 120 120" aria-hidden focusable="false">
          <path d={starPath(0, 0, 54, 0.56)} fill="none" stroke="currentColor" strokeWidth=".8" />
          <path d={starPath(0, 0, 54, 0.56, 22.5)} fill="none" stroke="currentColor" strokeWidth=".8" opacity=".6" />
        </svg>
        <Crescent className="nr-hero-fallback-mark" />
      </div>
    );

  return (
    <header className="nr-hero" ref={root} id="top">
      <NoorDefs />
      <div className="nr-hero-bg" aria-hidden />
      <div className="nr-hero-lamps" aria-hidden>
        {LAMPS.map((l, i) => (
          <div className="nr-lamp-slot" key={i} style={{ left: l.x, '--lw': l.w } as CSSProperties}>
            <div className="nr-pivot">
              <div className="nr-lamp-sway" style={{ animationDelay: `${-i * 1.7}s` }}>
                <Fanoos chain={l.chain} className="nr-lamp" />
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="nr-hero-inner">
        <Crescent className="nr-hero-mark nr-fade" />
        <p className="nr-kicker nr-fade">{content.hero.kicker || 'Together with their families'}</p>
        <div className="nr-hero-arch">
          <NoorFrame shape="arch">{media(false)}</NoorFrame>
        </div>
        <div className="nr-hero-pool">
          <div className="nr-reflect" aria-hidden>
            <NoorFrame shape="arch">{media(true)}</NoorFrame>
          </div>
          <div className="nr-ripple" aria-hidden />
          {general ? (
            <h1 className="nr-names nr-names-general">
              <span className="nr-name">{content.title}</span>
            </h1>
          ) : (
            <h1 className="nr-names" aria-label={`${names[0]} ${joiner} ${names[1]}`}>
              <span className="nr-name">{names[0]}</span>
              <span className="nr-weds">{joiner}</span>
              <span className="nr-name">{names[1]}</span>
            </h1>
          )}
        </div>
        {content.hero.tagline && <p className="nr-tagline nr-fade">{content.hero.tagline}</p>}
        {parts && (
          <p className="nr-date nr-fade">
            <span>{parts.day}</span>
            <i aria-hidden />
            <span>{parts.month}</span>
            <i aria-hidden />
            <span>{parts.year}</span>
          </p>
        )}
        {place && <p className="nr-place nr-fade">{place}</p>}
      </div>
      <div className="nr-scroll nr-fade" aria-hidden>
        <span />
      </div>
    </header>
  );
}
