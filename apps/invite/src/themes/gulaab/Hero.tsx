import { dateParts } from '@nimantran/shared';
import { useRef } from 'react';
import { gsap, prefersReducedMotion, SplitText, useGSAP } from '../../engine/gsap';
import { useExperience } from '../../experience/context';
import { Img } from '../../lib/media';
import { BotanicalLeft, BotanicalRight, PortraitArt } from './art';
import { GulaabFrame } from './Frame';

export function GulaabHero() {
  const { content, names, joiner, opened, main, mode } = useExperience();
  const root = useRef<HTMLElement>(null);
  const general = content.kind === 'general' && content.title;
  const parts = main?.date ? dateParts(main.date) : null;
  const city = main?.address ? main.address.split(',').map((s) => s.trim()).filter(Boolean).slice(-2, -1)[0] ?? '' : '';
  const place = city || main?.venueName || '';
  const len = Math.max(5, names[0].length, names[1].length);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const q = gsap.utils.selector(root);
      const lines = q('.gl-bot path');
      if (!opened) {
        gsap.set(q('.gl-fade, .gl-name, .gl-amp'), { autoAlpha: 0 });
        gsap.set(lines, { drawSVG: 0 });
        gsap.set(q('.gl-photo'), { clipPath: 'inset(100% 0% 0% 0% round 50% 50% 0 0)' });
        return;
      }
      const split = q('.gl-name').map((el) => SplitText.create(el, { type: 'chars', mask: 'chars' }));
      const tl = gsap.timeline({ defaults: { ease: 'silk' } });
      tl.to(q('.gl-photo'), { clipPath: 'inset(0% 0% 0% 0% round 50% 50% 0 0)', duration: 1.8, ease: 'ceremony' }, 0)
        .from(q('.gl-photo img, .gl-photo video, .gl-photo .gl-fallback'), { scale: 1.3, duration: 2.6 }, 0)
        .fromTo(lines, { drawSVG: 0 }, { drawSVG: '100%', duration: 2.4, stagger: 0.012, ease: 'ceremony' }, 0.15)
        .from(q('.gl-fr-line'), { autoAlpha: 0, x: -12, y: -12, duration: 1.4 }, 0.9)
        .to(q('.gl-kicker'), { autoAlpha: 1, duration: 1.1 }, 0.4)
        .set(q('.gl-name'), { autoAlpha: 1 }, 0.7)
        .from(split.flatMap((s) => s.chars), { yPercent: 118, rotate: 7, duration: 1.2, stagger: 0.05 }, 0.7)
        .fromTo(q('.gl-amp'), { autoAlpha: 0, scale: 0.4, rotate: -20 }, { autoAlpha: 1, scale: 1, rotate: 0, duration: 1.1, ease: 'back.out(2)' }, 1.3)
        .to(q('.gl-meta .gl-fade, .gl-scroll'), { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.14 }, 1.5);

      gsap.to(q('.gl-photo img'), {
        yPercent: 10,
        ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
      });
    },
    { scope: root, dependencies: [opened], revertOnUpdate: true },
  );

  const photo = content.hero.image;
  const alt = `${names[0]} and ${names[1]}`;
  return (
    <header className="gl-hero" ref={root} id="top" style={{ '--len': len } as React.CSSProperties}>
      <BotanicalLeft className="gl-bot gl-bot-l" />
      <BotanicalRight className="gl-bot gl-bot-r" />
      <div className="gl-hero-inner">
        <p className="gl-kicker gl-fade">{content.hero.kicker || 'Together with their families'}</p>
        <div className="gl-stage">
          <div className="gl-photo">
            <GulaabFrame shape="arch">
              {content.hero.video?.url && mode !== 'preview' ? (
                <video src={content.hero.video.url} poster={photo?.url} autoPlay muted loop playsInline aria-label={alt} />
              ) : photo?.url ? (
                <Img media={photo} alt={alt} eager />
              ) : (
                <div className="gl-fallback">
                  <PortraitArt />
                </div>
              )}
            </GulaabFrame>
          </div>
          {general ? (
            <h1 className="gl-names gl-names-general">
              <span className="gl-name">{content.title}</span>
            </h1>
          ) : (
            <h1 className="gl-names" aria-label={`${names[0]} ${joiner} ${names[1]}`}>
              <span className="gl-name gl-name-1">{names[0]}</span>
              {/* A glyph (&, +) gets the big ampersand treatment; a word (weds, sang) is set in script. */}
              <span className={joiner.trim().length <= 2 ? 'gl-amp' : 'gl-amp gl-amp-word'} aria-hidden>
                {joiner}
              </span>
              <span className="gl-name gl-name-2">{names[1]}</span>
            </h1>
          )}
        </div>
        <div className="gl-meta">
          {content.hero.tagline && <p className="gl-tagline gl-fade">{content.hero.tagline}</p>}
          {parts && (
            <p className="gl-date gl-fade" aria-label={`${parts.weekday}, ${parts.day} ${parts.month} ${parts.year}`}>
              <span className="gl-day" aria-hidden>{parts.day}</span>
              <span className="gl-dm" aria-hidden>
                <b>{parts.month}</b>
                <i>
                  {parts.year}
                  {place ? ` · ${place}` : ''}
                </i>
              </span>
            </p>
          )}
          {!parts && place && <p className="gl-place gl-fade">{place}</p>}
        </div>
      </div>
      <div className="gl-scroll gl-fade" aria-hidden>
        <span />
      </div>
    </header>
  );
}
