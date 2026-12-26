import { useRef } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '../../engine/gsap';
import { useExperience, type SectionProps } from '../../experience/context';
import { PersonCard } from '../../sections/basic';
import { DEFAULT_TITLES, Section, SectionHead } from '../../sections/kit';
import { Sparkle } from './art';

/** Star positions along each half of the trail: [left %, top %, size px]. */
const STARS: Array<[number, number, number]> = [
  [62, 14, 9],
  [36, 42, 13],
  [58, 72, 8],
];

function Trail({ flip }: { flip?: boolean }) {
  return (
    <div className={`cn-link-trail${flip ? ' is-flip' : ''}`}>
      <svg viewBox="0 0 40 200" preserveAspectRatio="none" focusable="false">
        <path d="M20 0C33 46 7 104 20 200" fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      </svg>
      {STARS.map(([x, y, size], i) => (
        <span key={i} className="cn-link-star" style={{ left: `${x}%`, top: `${y}%`, width: size }}>
          <Sparkle />
        </span>
      ))}
    </div>
  );
}

/**
 * Chandni's couple: two moon-arch portraits joined by a trail of stars, with
 * the "&" held in a small gold medallion. The trail draws itself as the page
 * scrolls; on wide screens the portraits drift together as they arrive.
 */
export function ChandniCouple({ tone }: SectionProps) {
  const { content, t } = useExperience();
  const { bride, groom, order } = content.couple;
  const people = order === 'bride-first' ? ([[bride, t('Bride')], [groom, t('Groom')]] as const) : ([[groom, t('Groom')], [bride, t('Bride')]] as const);
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !root.current) return;
      const link = root.current.querySelector('.cn-link');
      if (!link) return;
      const q = gsap.utils.selector(link);
      const [top, bottom] = q('.cn-link-trail path');
      const [starsTop, starsBottom] = [q('.cn-link-trail:first-child .cn-link-star'), q('.cn-link-trail.is-flip .cn-link-star')];
      gsap
        .timeline({ scrollTrigger: { trigger: link, start: 'top 82%', end: 'bottom 58%', scrub: 0.8 } })
        .from(top!, { drawSVG: 0, duration: 1, ease: 'none' }, 0)
        .from(starsTop, { scale: 0, autoAlpha: 0, rotate: -90, duration: 0.3, stagger: 0.28 }, 0.1)
        .from(q('.cn-link-medal circle'), { drawSVG: '50% 50%', duration: 0.6, stagger: 0.1 }, 0.85)
        .from(q('.cn-link-amp'), { scale: 0.3, autoAlpha: 0, duration: 0.5, ease: 'back.out(2)' }, 1)
        .from(q('.cn-link-halo'), { scale: 0.2, autoAlpha: 0, duration: 0.6 }, 1)
        .from(bottom!, { drawSVG: 0, duration: 1, ease: 'none' }, 1.3)
        .from(starsBottom, { scale: 0, autoAlpha: 0, rotate: 90, duration: 0.3, stagger: 0.28 }, 1.4);

      // Wide screens: the two portraits glide in towards each other.
      const mm = gsap.matchMedia();
      mm.add('(min-width: 760px)', () => {
        const cards = gsap.utils.toArray<HTMLElement>('.person', root.current);
        cards.forEach((card, i) => {
          gsap.from(card, {
            x: i === 0 ? -70 : 70,
            ease: 'none',
            scrollTrigger: { trigger: root.current, start: 'top 90%', end: 'top 30%', scrub: 0.8 },
          });
        });
      });
    },
    { scope: root },
  );

  return (
    <Section id="couple" tone={tone} className="cn-couple-sec">
      <SectionHead title={t(DEFAULT_TITLES.couple)} />
      <div className="couple cn-couple" ref={root}>
        <PersonCard person={people[0][0]} fallback={people[0][1]} />
        <div className="cn-link" aria-hidden>
          <Trail />
          <div className="cn-link-medal">
            <span className="cn-link-halo" />
            <svg viewBox="0 0 100 100" focusable="false">
              <circle cx="50" cy="50" r="47" fill="none" stroke="currentColor" strokeWidth="1.2" />
              <circle cx="50" cy="50" r="41" fill="none" stroke="currentColor" strokeWidth="0.6" opacity="0.6" />
            </svg>
            <span className="cn-link-amp">&amp;</span>
          </div>
          <Trail flip />
        </div>
        <PersonCard person={people[1][0]} fallback={people[1][1]} />
      </div>
    </Section>
  );
}
