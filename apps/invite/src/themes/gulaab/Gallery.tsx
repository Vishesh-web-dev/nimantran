import { useExperience, type SectionProps } from '../../experience/context';
import { Img } from '../../lib/media';
import { DEFAULT_TITLES, Section, SectionHead } from '../../sections/kit';
import { useLightbox } from '../../sections/Gallery';

/** Offset editorial grid: frames of different sizes, stepped down the page, captions in small italics. */
export function GulaabGallery({ tone }: SectionProps) {
  const { t, content } = useExperience();
  const slides = content.gallery.items;
  const box = useLightbox(slides);
  return (
    <Section id="gallery" tone={tone} className="gl-gal-sec">
      <SectionHead title={content.gallery.title || t(DEFAULT_TITLES.gallery)} sub={content.gallery.subtitle} />
      <div className="gl-gal">
        {slides.map((s, i) => (
          <figure className="gl-gal-item" key={i} data-k={i % 6}>
            <button type="button" className="gl-gal-btn" onClick={() => box.show(i)} aria-label={s.caption ? t('Open photo: {caption}', { caption: s.caption }) : t('Open photo {n}', { n: i + 1 })}>
              <span className="gl-gal-img" data-reveal="clip-up" data-delay={String((i % 2) * 0.1)}>
                <Img media={s.media} alt={s.caption || s.media.alt || ''} />
              </span>
            </button>
            {s.caption && <figcaption className="gl-gal-cap">{s.caption}</figcaption>}
          </figure>
        ))}
      </div>
      {box.node}
    </Section>
  );
}
