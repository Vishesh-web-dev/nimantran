import type { CSSProperties } from 'react';
import { useExperience, type SectionProps } from '../../experience/context';
import { Img, lines } from '../../lib/media';
import { EventGlyph, InfoGlyph } from '../../ornaments/icons';
import { archMask, archPath } from '../../ornaments/arch';
import { BlessingMark, Crescent } from '../../ornaments/symbols';
import { EventActions, eventWhen, PrivateTag } from '../../sections/Events';
import { useLightbox } from '../../sections/Gallery';
import { DEFAULT_TITLES, Section, SectionHead } from '../../sections/kit';
import { Fanoos, Rosette } from './art';
import { archLine } from './art';

const CAP_FILL = archPath(298, 200, { x: 1, y: 1, spring: 198 });
const CAP_LINE = archLine(298, 200, { x: 1, y: 1, spring: 198 });
const CAP_LINE2 = archLine(274, 200, { x: 13, y: 13, spring: 184 });

/** Events as a colonnade of mihrab arches, each with a lantern hanging inside. */
export function NoorEvents({ tone }: SectionProps) {
  const { t, lang, events } = useExperience();
  return (
    <Section id="events" tone={tone} className="nr-events">
      <SectionHead title={t(DEFAULT_TITLES.events)} sub={t('Each ceremony has its own evening. Here is when and where.')} />
      <ul className="nr-colonnade" data-count={events.length} data-many={events.length > 3 ? '' : undefined}>
        {events.map((e, i) => (
          <li className="nr-ev-li" key={e.id} data-reveal="rise" data-delay={String(Math.min(i, 2) * 0.12)}>
            <article className="nr-ev">
              <div className="nr-ev-cap">
                <svg viewBox="0 0 300 200" aria-hidden focusable="false">
                  <path d={CAP_FILL} className="nr-ev-fill" />
                  <path d={CAP_LINE2} className="nr-ev-line2" />
                  <path d={CAP_LINE} className="nr-ev-line" />
                </svg>
                <div className="nr-ev-lamp">
                  <div className="nr-lamp-sway" style={{ animationDelay: `${-i * 1.4}s` }}>
                    <Fanoos chain={20} className="nr-lamp" />
                  </div>
                </div>
              </div>
              <div className="nr-ev-body">
                <PrivateTag event={e} />
                <span className="nr-ev-icon">
                  <EventGlyph icon={e.icon} />
                </span>
                <h3 className="nr-ev-name">{e.name}</h3>
                <p className="nr-ev-when">{eventWhen(e, lang)}</p>
                {e.image?.url && (
                  <div className="nr-ev-img">
                    <Img media={e.image} alt={e.name} />
                  </div>
                )}
                <div className="nr-ev-meta">
                  {(e.venueName || e.address) && (
                    <p className="nr-ev-row">
                      <InfoGlyph icon="map" />
                      <span>
                        {e.venueName && <strong>{e.venueName}</strong>}
                        {e.address && <span className="nr-ev-addr">{e.address}</span>}
                      </span>
                    </p>
                  )}
                  {e.dressCode && (
                    <p className="nr-ev-row">
                      <InfoGlyph icon="dress" />
                      <span>{e.dressCode}</span>
                    </p>
                  )}
                </div>
                {e.description && <p className="nr-ev-desc">{e.description}</p>}
                <EventActions event={e} />
              </div>
            </article>
          </li>
        ))}
      </ul>
    </Section>
  );
}

const ASPECTS = ['3 / 4.1', '3 / 3.5', '3 / 4.5', '3 / 3.8'];
const GAL_MASK = archMask(300, 420, { spring: 250 });

/** Arch-shaped masonry; each photo sits in a thin gold arch. */
export function NoorGallery({ tone }: SectionProps) {
  const { t, content } = useExperience();
  const slides = content.gallery.items;
  const box = useLightbox(slides);
  return (
    <Section id="gallery" tone={tone} className="nr-gallery">
      <SectionHead title={content.gallery.title || t(DEFAULT_TITLES.gallery)} sub={content.gallery.subtitle} />
      <div className="nr-gal" style={{ '--nr-arch-mask': GAL_MASK } as CSSProperties}>
        {slides.map((s, i) => (
          <button
            type="button"
            className="nr-gal-item"
            key={i}
            style={{ aspectRatio: ASPECTS[i % ASPECTS.length] }}
            onClick={() => box.show(i)}
            data-reveal="rise"
            data-delay={String((i % 3) * 0.08)}
            aria-label={s.caption ? t('Open photo: {caption}', { caption: s.caption }) : t('Open photo {n}', { n: i + 1 })}
          >
            <span className="nr-gal-inner">
              <Img media={s.media} alt={s.caption} />
              {s.caption && <span className="gal-cap">{s.caption}</span>}
            </span>
          </button>
        ))}
      </div>
      {box.node}
    </Section>
  );
}

/** Big calligraphy inside a rosette that draws itself. */
export function NoorBlessing({ tone }: SectionProps) {
  const { content } = useExperience();
  const { symbol, mantra, lead, elders } = content.blessing;
  const arabic = symbol === 'bismillah';
  const lang = symbol === 'ik-onkar' ? 'pa' : symbol === 'cross' ? 'en' : 'sa';
  return (
    <Section id="blessing" tone={tone} narrow className="nr-blessing-sec">
      <div className="blessing nr-blessing">
        {symbol !== 'none' && (
          <div className="nr-rosette-wrap">
            <Rosette className="nr-rosette" />
            <div className="nr-rosette-core">
              {arabic ? (
                mantra ? (
                  <p className="nr-calli" dir="rtl" lang="ar" data-reveal="fade" data-delay="0.9">
                    {mantra}
                  </p>
                ) : (
                  <Crescent className="nr-core-mark" />
                )
              ) : (
                <BlessingMark symbol={symbol} className="nr-core-mark" />
              )}
            </div>
          </div>
        )}
        {!arabic && mantra && (
          <p className="blessing-mantra" lang={lang} data-reveal="fade" data-delay="0.3">
            {mantra}
          </p>
        )}
        {lead && (
          <p className="blessing-lead" data-split="lines">
            {lead}
          </p>
        )}
        {elders && (
          <ul className="blessing-elders" data-stagger="0.14">
            {lines(elders).map((l, i) => (
              <li key={i}>{l}</li>
            ))}
          </ul>
        )}
      </div>
    </Section>
  );
}
