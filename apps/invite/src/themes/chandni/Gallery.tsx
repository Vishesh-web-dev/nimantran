import { useEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '../../engine/gsap';
import { useExperience, type SectionProps } from '../../experience/context';
import { Img } from '../../lib/media';
import { useLightbox } from '../../sections/Gallery';
import { DEFAULT_TITLES, Section, SectionHead } from '../../sections/kit';
import { Sparkle } from './art';

/** Tile shapes, repeating: moon arch, soft rectangle, full moon, tall arch, soft square. */
const SHAPES = ['arch', 'soft', 'moon', 'tall', 'square'] as const;
const WIDE = '(min-width: 860px)';

function useColumns(): number {
  const [cols, setCols] = useState(() => (typeof window !== 'undefined' && window.matchMedia(WIDE).matches ? 3 : 2));
  useEffect(() => {
    const mq = window.matchMedia(WIDE);
    const on = () => setCols(mq.matches ? 3 : 2);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return cols;
}

/**
 * Chandni's photo wall: staggered columns of moon-shaped frames that drift at
 * different speeds, so the wall feels like a night sky passing by. Every
 * frame has a fixed shape, so nothing jumps while photos load. Each photo
 * rises into its frame from below, settles from a slow zoom, then drifts
 * gently inside the frame; a gold rim and a star finish it.
 */
export function ChandniGallery({ tone }: SectionProps) {
  const { content, t } = useExperience();
  const slides = content.gallery.items;
  const box = useLightbox(slides);
  const cols = useColumns();
  const root = useRef<HTMLDivElement>(null);
  const columns = Array.from({ length: cols }, (_, c) => slides.map((s, i) => ({ s, i })).filter(({ i }) => i % cols === c));

  useGSAP(
    () => {
      if (prefersReducedMotion() || !root.current) return;
      const wall = root.current;
      gsap.utils.toArray<HTMLElement>('.cn-gal-tile', wall).forEach((tile) => {
        const img = tile.querySelector('img');
        const moon = tile.dataset.shape === 'moon';
        const tl = gsap.timeline({ scrollTrigger: { trigger: tile, start: 'top 94%', once: true } });
        tl.fromTo(
          tile.querySelector('.cn-gal-img'),
          { clipPath: moon ? 'circle(0% at 50% 50%)' : 'inset(100% 0% 0% 0%)' },
          { clipPath: moon ? 'circle(72% at 50% 50%)' : 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'ceremony', clearProps: 'clipPath' },
          0,
        );
        if (img) tl.fromTo(img, { scale: 1.4 }, { scale: 1.14, duration: 2.2, ease: 'silk' }, 0);
        tl.from(tile.querySelector('.cn-gal-rim'), { autoAlpha: 0, scale: 1.06, duration: 1.2, ease: 'silk' }, 0.95);
        tl.from(tile.querySelector('.cn-gal-star'), { autoAlpha: 0, scale: 0, rotate: -120, duration: 1, ease: 'back.out(2.4)' }, 1.25);
        const cap = tile.querySelector('.cn-gal-cap');
        if (cap) tl.from(cap, { autoAlpha: 0, y: 14, duration: 0.9 }, 1.05);
        // The photo drifts inside its frame while the page scrolls.
        if (img) gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: tile, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
      // Columns pass at different speeds, like layers of sky.
      gsap.utils.toArray<HTMLElement>('.cn-gal-col', wall).forEach((col, c) => {
        const travel = c % 2 === 1 ? 70 : 24;
        gsap.fromTo(col, { y: travel }, { y: -travel, ease: 'none', scrollTrigger: { trigger: wall, start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
      });
    },
    { scope: root, dependencies: [cols, slides.length], revertOnUpdate: true },
  );

  return (
    <Section id="gallery" tone={tone} className="cn-gal-sec">
      <SectionHead title={content.gallery.title || t(DEFAULT_TITLES.gallery)} sub={content.gallery.subtitle} />
      <div className="cn-gal" ref={root} data-cols={cols}>
        {columns.map((col, c) => (
          <div className="cn-gal-col" key={c}>
            {col.map(({ s, i }) => (
              <button
                type="button"
                key={i}
                className="cn-gal-tile"
                data-shape={SHAPES[i % SHAPES.length]}
                onClick={() => box.show(i)}
                aria-label={s.caption ? t('Open photo: {caption}', { caption: s.caption }) : t('Open photo {n}', { n: i + 1 })}
              >
                <span className="cn-gal-frame">
                  <span className="cn-gal-img">
                    <Img media={s.media} alt={s.caption} />
                  </span>
                  <span className="cn-gal-rim" aria-hidden />
                  <span className="cn-gal-star" aria-hidden>
                    <Sparkle />
                  </span>
                </span>
                {s.caption && <span className="cn-gal-cap">{s.caption}</span>}
              </button>
            ))}
          </div>
        ))}
      </div>
      {box.node}
    </Section>
  );
}
