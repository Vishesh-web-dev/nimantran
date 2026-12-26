import { dateParts } from '@nimantran/shared';
import { useRef } from 'react';
import { gsap, prefersReducedMotion, splitLetters, useGSAP } from '../../engine/gsap';
import { useExperience } from '../../experience/context';
import { Img } from '../../lib/media';
import { Ganesha } from '../../ornaments/symbols';
import { HaveliDefs, MarigoldString, Toran } from './art';
import { HaveliFrame } from './Frame';

export function HaveliHero() {
  const { t, lang, content, names, joiner, opened, main, mode } = useExperience();
  const root = useRef<HTMLElement>(null);
  const general = content.kind === 'general' && content.title;
  const parts = main?.date ? dateParts(main.date, lang) : null;
  const city = main?.address ? main.address.split(',').map((s) => s.trim()).filter(Boolean).slice(-2, -1)[0] ?? '' : '';
  const place = city || main?.venueName || '';

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const q = gsap.utils.selector(root);
      if (!opened) {
        gsap.set(q('.hv-hero-fade, .hv-name, .hv-weds'), { autoAlpha: 0 });
        gsap.set(q('.hv-hero-ladi'), { yPercent: -105 });
        gsap.set(q('.hv-hero-photo'), { clipPath: 'inset(100% -8% -10% -8%)' });
        return;
      }
      const letters = q('.hv-name').flatMap((el) => splitLetters(el));
      const tl = gsap.timeline({ defaults: { ease: 'silk' } });
      tl.to(q('.hv-hero-ladi'), { yPercent: 0, duration: 2, ease: 'elastic.out(1, 0.5)', stagger: 0.07 }, 0)
        .fromTo(q('.hv-hero-toran'), { y: -60, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.4 }, 0.1)
        .to(q('.hv-hero-photo'), { clipPath: 'inset(-14% -8% -10% -8%)', duration: 1.8, ease: 'ceremony' }, 0.15)
        .from(q('.hv-hero-photo img, .hv-hero-photo video, .hv-hero-photo .hv-hero-fallback'), { scale: 1.35, duration: 2.6, ease: 'silk' }, 0.15)
        .to(q('.hv-hero-fade'), { autoAlpha: 1, duration: 1.2, stagger: 0.12 }, 0.6)
        .set(q('.hv-name'), { autoAlpha: 1 }, 0.7)
        .from(letters, { yPercent: 115, rotate: 8, duration: 1.2, stagger: 0.045 }, 0.7)
        .fromTo(q('.hv-weds'), { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 1.1, ease: 'back.out(2)' }, 1.1);

      // Leaving the hero: the photo sinks slower than the page, garlands lift away.
      gsap.to(q('.hv-hero-photo img'), {
        yPercent: 12,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
      });
      gsap.to(q('.hv-hero-ladis'), {
        yPercent: -30,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
      });
    },
    { scope: root, dependencies: [opened], revertOnUpdate: true },
  );

  const photo = content.hero.image;
  return (
    <header className="hv-hero" ref={root} id="top">
      <HaveliDefs />
      <Toran className="hv-hero-toran" width={900} flowers={31} />
      <div className="hv-hero-ladis hv-hero-ladis-l" aria-hidden>
        <MarigoldString className="hv-hero-ladi" count={16} />
        <MarigoldString className="hv-hero-ladi" count={11} />
        <MarigoldString className="hv-hero-ladi" count={7} />
      </div>
      <div className="hv-hero-ladis hv-hero-ladis-r" aria-hidden>
        <MarigoldString className="hv-hero-ladi" count={7} />
        <MarigoldString className="hv-hero-ladi" count={11} />
        <MarigoldString className="hv-hero-ladi" count={16} />
      </div>
      <div className="hv-hero-inner">
        <p className="hv-kicker hv-hero-fade">{content.hero.kicker || t('Together with their families')}</p>
        <div className="hv-hero-grid">
          {general ? (
            <h1 className="hv-names hv-names-general">
              <span className="hv-name">{content.title}</span>
            </h1>
          ) : (
            <h1 className="hv-names" aria-label={`${names[0]} ${joiner} ${names[1]}`}>
              <span className="hv-name hv-name-1">{names[0]}</span>
              <span className="hv-weds">{joiner}</span>
              <span className="hv-name hv-name-2">{names[1]}</span>
            </h1>
          )}
          <div className="hv-hero-photo">
            <HaveliFrame shape="arch">
              {content.hero.video?.url && mode !== 'preview' ? (
                <video src={content.hero.video.url} poster={photo?.url} autoPlay muted loop playsInline aria-label={t('{a} and {b}', { a: names[0], b: names[1] })} />
              ) : photo?.url ? (
                <Img media={photo} alt={t('{a} and {b}', { a: names[0], b: names[1] })} eager />
              ) : (
                <div className="hv-hero-fallback">
                  <Ganesha className="hv-hero-fallback-mark" />
                </div>
              )}
            </HaveliFrame>
          </div>
        </div>
        {content.hero.tagline && <p className="hv-tagline hv-hero-fade">{content.hero.tagline}</p>}
        {parts && (
          <p className="hv-date hv-hero-fade">
            <span>{parts.day}</span>
            <i aria-hidden>◆</i>
            <span>{parts.month}</span>
            <i aria-hidden>◆</i>
            <span>{parts.year}</span>
          </p>
        )}
        {place && <p className="hv-place hv-hero-fade">{place}</p>}
      </div>
      <div className="hv-scroll hv-hero-fade" aria-hidden>
        <span />
      </div>
    </header>
  );
}
