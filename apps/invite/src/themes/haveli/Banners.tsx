import { useRef } from 'react';
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from '../../engine/gsap';
import { useExperience, type SectionProps } from '../../experience/context';
import { Img } from '../../lib/media';
import { EventGlyph, InfoGlyph } from '../../ornaments/icons';
import { EventActions, eventWhen, PrivateTag } from '../../sections/Events';
import { DEFAULT_TITLES, Section, SectionHead } from '../../sections/kit';

const CLOTHS = ['marigold', 'rani', 'lime', 'leaf'] as const;

/** Events as festival banners hung on cords; they sway with the speed of your scroll. */
export function HaveliBanners({ tone }: SectionProps) {
  const { t, lang, events } = useExperience();
  const list = useRef<HTMLUListElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !list.current) return;
      const items = gsap.utils.toArray<HTMLElement>('.hv-banner-swing', list.current);
      const setters = items.map((el) => gsap.quickTo(el, 'rotation', { duration: 1.4, ease: 'elastic.out(1, 0.28)' }));
      let settle = 0;
      ScrollTrigger.create({
        trigger: list.current,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate(self) {
          const v = gsap.utils.clamp(-9, 9, self.getVelocity() / -260);
          setters.forEach((set, i) => set(v * (i % 2 ? 1 : 0.8)));
          window.clearTimeout(settle);
          settle = window.setTimeout(() => setters.forEach((set) => set(0)), 140);
        },
      });
      items.forEach((el) => {
        gsap.from(el, { rotation: -14, y: -60, autoAlpha: 0, duration: 1.6, ease: 'elastic.out(1, 0.45)', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
      });
    },
    { scope: list },
  );

  return (
    <Section id="events" tone={tone} className="hv-events">
      <SectionHead title={t(DEFAULT_TITLES.events)} sub={t('Every ceremony is a reason to gather. Here is where and when.')} />
      <ul className="hv-banners" ref={list}>
        {events.map((e, i) => (
          <li className="hv-banner" key={e.id} data-cloth={CLOTHS[i % CLOTHS.length]}>
            <div className="hv-banner-swing">
              <svg className="hv-banner-cord" viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden>
                <path d="M14 60 100 6l86 54" fill="none" stroke="currentColor" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
              </svg>
              <span className="hv-banner-nail" aria-hidden />
              <article className="hv-banner-cloth">
                <PrivateTag event={e} />
                <span className="hv-banner-icon">
                  <EventGlyph icon={e.icon} />
                </span>
                <h3 className="hv-banner-name">{e.name}</h3>
                <p className="hv-banner-when">{eventWhen(e, lang)}</p>
                {e.image?.url && (
                  <div className="hv-banner-img">
                    <Img media={e.image} alt={e.name} />
                  </div>
                )}
                {(e.venueName || e.address) && (
                  <p className="hv-banner-row">
                    <InfoGlyph icon="map" className="icon" />
                    <span>
                      <strong>{e.venueName}</strong>
                      {e.address && <span className="hv-banner-addr">{e.address}</span>}
                    </span>
                  </p>
                )}
                {e.dressCode && (
                  <p className="hv-banner-row">
                    <InfoGlyph icon="dress" className="icon" />
                    <span>{e.dressCode}</span>
                  </p>
                )}
                {e.description && <p className="hv-banner-desc">{e.description}</p>}
                <EventActions event={e} />
              </article>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}
