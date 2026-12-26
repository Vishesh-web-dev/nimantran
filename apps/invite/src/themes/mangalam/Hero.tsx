import { dateParts } from '@nimantran/shared';
import { useRef, type CSSProperties } from 'react';
import { gsap, prefersReducedMotion, splitLetters, useGSAP } from '../../engine/gsap';
import { useExperience } from '../../experience/context';
import { Img } from '../../lib/media';
import { Ganesha } from '../../ornaments/symbols';
import { BananaFrond, BrassBell, MangalamDefs } from './art';
import { MangalamFrame } from './Frame';
import { ZARI_H, ZARI_V } from './patterns';

export function MangalamHero() {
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
        gsap.set(q('.mg-fade, .mg-name, .mg-joiner'), { autoAlpha: 0 });
        gsap.set(q('.mg-hbell'), { yPercent: -110 });
        gsap.set(q('.mg-band'), { clipPath: 'inset(0 0 100% 0)' });
        gsap.set(q('.mg-band-b'), { clipPath: 'inset(0 100% 0 0)' });
        gsap.set(q('.mg-frond'), { autoAlpha: 0, rotate: -22, transformOrigin: '50% 100%' });
        gsap.set(q('.mg-hero-photo'), { clipPath: 'inset(100% -8% -10% -8%)' });
        return;
      }
      const letters = q('.mg-name').flatMap((el) => splitLetters(el));
      const tl = gsap.timeline({ defaults: { ease: 'silk' } });
      tl.to(q('.mg-band'), { clipPath: 'inset(0 0 0% 0)', duration: 1.8, ease: 'ceremony' }, 0)
        .to(q('.mg-band-b'), { clipPath: 'inset(0 0% 0 0)', duration: 1.6, ease: 'ceremony' }, 0.5)
        .to(q('.mg-hbell'), { yPercent: 0, duration: 1.9, ease: 'elastic.out(1, 0.5)', stagger: 0.09 }, 0.1)
        .to(q('.mg-frond'), { autoAlpha: 1, rotate: 0, duration: 2, ease: 'elastic.out(1, 0.6)', stagger: 0.12 }, 0.3)
        .to(q('.mg-hero-photo'), { clipPath: 'inset(-16% -8% -10% -8%)', duration: 1.8, ease: 'ceremony' }, 0.2)
        .from(q('.mg-hero-photo img, .mg-hero-photo video, .mg-hero-photo .mg-hero-fallback'), { scale: 1.3, duration: 2.6 }, 0.2)
        .to(q('.mg-fade'), { autoAlpha: 1, duration: 1.2, stagger: 0.12 }, 0.7)
        .set(q('.mg-name'), { autoAlpha: 1 }, 0.8)
        .from(letters, { yPercent: 115, rotate: 7, duration: 1.2, stagger: 0.045 }, 0.8)
        .fromTo(q('.mg-joiner'), { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 1.1, ease: 'back.out(2)' }, 1.2);

      gsap.to(q('.mg-hero-photo img'), {
        yPercent: 10,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
      });
    },
    { scope: root, dependencies: [opened], revertOnUpdate: true },
  );

  const photo = content.hero.image;
  const vars = { '--mg-zari-v': ZARI_V, '--mg-zari-h': ZARI_H } as CSSProperties;
  return (
    <header className="mg-hero" ref={root} id="top" style={vars}>
      <MangalamDefs />
      <div className="mg-band mg-band-l" aria-hidden />
      <div className="mg-band mg-band-r" aria-hidden />
      <div className="mg-band-b" aria-hidden />
      <div className="mg-rod" aria-hidden>
        <BrassBell className="mg-hbell mg-hbell-1" chain={26} />
        <BrassBell className="mg-hbell mg-hbell-2" chain={52} />
        <BrassBell className="mg-hbell mg-hbell-3" chain={52} />
        <BrassBell className="mg-hbell mg-hbell-4" chain={26} />
      </div>
      <div className="mg-fronds mg-fronds-l" aria-hidden>
        <BananaFrond className="mg-frond mg-frond-a" />
        <BananaFrond className="mg-frond mg-frond-b" />
      </div>
      <div className="mg-fronds mg-fronds-r" aria-hidden>
        <BananaFrond className="mg-frond mg-frond-a" />
        <BananaFrond className="mg-frond mg-frond-b" />
      </div>
      <div className="mg-hero-inner">
        <p className="mg-kicker mg-fade">{content.hero.kicker || t('Together with their families')}</p>
        <div className="mg-hero-grid">
          <div className="mg-hero-photo">
            <MangalamFrame shape="arch">
              {content.hero.video?.url && mode !== 'preview' ? (
                <video src={content.hero.video.url} poster={photo?.url} autoPlay muted loop playsInline aria-label={t('{a} and {b}', { a: names[0], b: names[1] })} />
              ) : photo?.url ? (
                <Img media={photo} alt={t('{a} and {b}', { a: names[0], b: names[1] })} eager />
              ) : (
                <div className="mg-hero-fallback">
                  <Ganesha className="mg-hero-fallback-mark" />
                </div>
              )}
            </MangalamFrame>
          </div>
          {general ? (
            <h1 className="mg-names mg-names-general">
              <span className="mg-name">{content.title}</span>
            </h1>
          ) : (
            <h1 className="mg-names" aria-label={`${names[0]} ${joiner} ${names[1]}`}>
              <span className="mg-name mg-name-1">{names[0]}</span>
              <span className="mg-joiner">{joiner}</span>
              <span className="mg-name mg-name-2">{names[1]}</span>
            </h1>
          )}
        </div>
        {content.hero.tagline && <p className="mg-tagline mg-fade">{content.hero.tagline}</p>}
        {parts && (
          <p className="mg-date mg-fade">
            <span>{parts.day}</span>
            <i aria-hidden />
            <span>{parts.month}</span>
            <i aria-hidden />
            <span>{parts.year}</span>
          </p>
        )}
        {place && <p className="mg-place mg-fade">{place}</p>}
      </div>
    </header>
  );
}
