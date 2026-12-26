import { useRef } from 'react';
import { useExperience, type SectionProps } from '../../experience/context';
import { Img } from '../../lib/media';
import { InfoGlyph } from '../../ornaments/icons';
import { useLightbox } from '../../sections/Gallery';
import { DEFAULT_TITLES, Section, SectionHead } from '../../sections/kit';

/** Photos as polaroids pegged to a string of fairy lights. Swipe sideways; tap to enlarge. */
export function HaveliPolaroids({ tone }: SectionProps) {
  const { t, content } = useExperience();
  const items = content.gallery.items;
  const box = useLightbox(items);
  const strip = useRef<HTMLDivElement>(null);
  const nudge = (dir: number) => strip.current?.scrollBy({ left: dir * strip.current.clientWidth * 0.8, behavior: 'smooth' });

  return (
    <Section id="gallery" tone={tone} className="hv-moments">
      <SectionHead title={content.gallery.title || t(DEFAULT_TITLES.gallery)} sub={content.gallery.subtitle} />
      <div className="hv-strip" ref={strip} data-lenis-prevent-wheel>
        <ul className="hv-pols">
          {items.map((it, i) => (
            <li className="hv-pol" key={i} style={{ ['--tilt' as string]: `${((i * 47) % 9) - 4}deg`, ['--delay' as string]: `${(i % 5) * -0.7}s` }}>
              <svg className="hv-pol-string" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden>
                <path d="M0 4Q50 40 100 4" fill="none" stroke="#6b4a2a" strokeWidth="1.3" vectorEffect="non-scaling-stroke" />
              </svg>
              {[0.18, 0.36, 0.64, 0.82].map((t) => (
                <span key={t} className="hv-bulb" style={{ left: `${t * 100}%`, top: `${4 + 2 * (1 - t) * t * 36 * 1}px`, animationDelay: `${(i + t) * -0.9}s` }} aria-hidden />
              ))}
              <button type="button" className="hv-pol-card" onClick={() => box.show(i)} aria-label={it.caption ? t('Open photo: {caption}', { caption: it.caption }) : t('Open photo {n}', { n: i + 1 })}>
                <span className="hv-pol-peg" aria-hidden />
                <span className="hv-pol-img">
                  <Img media={it.media} alt={it.caption} />
                </span>
                <span className="hv-pol-cap">{it.caption || '\u00a0'}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      {items.length > 2 && (
        <div className="hv-strip-nav btn-row center">
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => nudge(-1)} aria-label={t('Earlier photos')}>
            <InfoGlyph icon="left" />
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => nudge(1)} aria-label={t('More photos')}>
            <InfoGlyph icon="right" />
          </button>
        </div>
      )}
      {box.node}
    </Section>
  );
}
