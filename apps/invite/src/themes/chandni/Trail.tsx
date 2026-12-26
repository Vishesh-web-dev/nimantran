import { useLayoutEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from '../../engine/gsap';
import { useExperience, type SectionProps } from '../../experience/context';
import { Img } from '../../lib/media';
import { EventGlyph, InfoGlyph } from '../../ornaments/icons';
import { EventActions, eventWhen, PrivateTag } from '../../sections/Events';
import { DEFAULT_TITLES, Section, SectionHead } from '../../sections/kit';
import { rng, Sparkle } from './art';

interface Trail {
  w: number;
  h: number;
  pts: Array<[number, number]>;
}

/** Events as stars on a constellation: the trail between them draws as you scroll. */
export function ChandniTrail({ tone }: SectionProps) {
  const { t, lang, events } = useExperience();
  const list = useRef<HTMLOListElement>(null);
  const line = useRef<SVGPathElement>(null);
  const [trail, setTrail] = useState<Trail | null>(null);

  useLayoutEffect(() => {
    const ol = list.current;
    if (!ol) return;
    const measure = () => {
      const lr = ol.getBoundingClientRect();
      const pts = Array.from(ol.querySelectorAll<HTMLElement>('.cn-node')).map((n): [number, number] => {
        const r = n.getBoundingClientRect();
        return [r.left + r.width / 2 - lr.left, r.top + r.height / 2 - lr.top];
      });
      setTrail((prev) => {
        const next = { w: Math.round(lr.width), h: Math.round(lr.height), pts: pts.map(([x, y]) => [Math.round(x), Math.round(y)] as [number, number]) };
        return prev && JSON.stringify(prev) === JSON.stringify(next) ? prev : next;
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(ol);
    window.addEventListener('load', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('load', measure);
    };
  }, [events.length]);

  const d = trail && trail.pts.length ? `M${trail.pts[0]![0]} 0L${trail.pts.map((p) => p.join(' ')).join('L')}L${trail.pts[trail.pts.length - 1]![0]} ${trail.h}` : '';
  const dust = trail
    ? (() => {
        const rand = rng(trail.pts.length * 13 + 5);
        return Array.from({ length: Math.max(6, trail.pts.length * 4) }, () => ({
          x: rand() * trail.w,
          y: rand() * trail.h,
          r: 0.8 + rand() * 1.4,
          o: 0.25 + rand() * 0.5,
        }));
      })()
    : [];

  useGSAP(
    () => {
      const ol = list.current;
      if (!ol || !d) return;
      const items = gsap.utils.toArray<HTMLElement>('.cn-stop', ol);
      if (prefersReducedMotion()) {
        items.forEach((i) => i.classList.add('is-lit'));
        return;
      }
      gsap.fromTo(line.current, { drawSVG: '0%' }, { drawSVG: '100%', ease: 'none', scrollTrigger: { trigger: ol, start: 'top 70%', end: 'bottom 62%', scrub: 0.5 } });
      items.forEach((el) => {
        ScrollTrigger.create({
          trigger: el,
          start: 'top 66%',
          onEnter: () => el.classList.add('is-lit'),
          onLeaveBack: () => el.classList.remove('is-lit'),
        });
        gsap.from(el.querySelector('.cn-card'), { autoAlpha: 0, y: 44, duration: 1.1, scrollTrigger: { trigger: el, start: 'top 86%', once: true } });
      });
      ScrollTrigger.refresh();
    },
    { scope: list, dependencies: [d], revertOnUpdate: true },
  );

  return (
    <Section id="events" tone={tone} className="cn-events">
      <SectionHead title={t(DEFAULT_TITLES.events)} sub={t('Follow the stars from one celebration to the next.')} />
      <ol className="cn-trail" ref={list}>
        {trail && d && (
          <svg className="cn-trail-svg" width={trail.w} height={trail.h} viewBox={`0 0 ${trail.w} ${trail.h}`} aria-hidden focusable="false">
            {dust.map((s, i) => (
              <circle key={i} className="cn-dust" cx={s.x} cy={s.y} r={s.r} opacity={s.o} style={{ animationDelay: `${-i * 0.7}s` }} />
            ))}
            <path d={d} className="cn-trail-base" fill="none" strokeWidth="1" strokeDasharray="2 7" strokeLinecap="round" />
            <path ref={line} d={d} className="cn-trail-line" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
        {events.map((e, i) => (
          <li className="cn-stop" key={e.id} data-side={i % 2 ? 'r' : 'l'}>
            <span className="cn-node" style={{ ['--kick' as string]: `${(i % 2) * 14}px` }} aria-hidden>
              <Sparkle className="cn-node-star" />
            </span>
            <article className="cn-card">
              <PrivateTag event={e} />
              {e.image?.url && (
                <div className="cn-card-img">
                  <Img media={e.image} alt={e.name} />
                </div>
              )}
              <div className="cn-card-body">
                <div className="cn-card-top">
                  <span className="cn-card-icon">
                    <EventGlyph icon={e.icon} />
                  </span>
                  <div>
                    <h3 className="cn-card-name">{e.name}</h3>
                    <p className="cn-card-when">{eventWhen(e, lang)}</p>
                  </div>
                </div>
                {(e.venueName || e.address) && (
                  <p className="cn-card-row">
                    <InfoGlyph icon="map" className="icon" />
                    <span>
                      <strong>{e.venueName}</strong>
                      {e.address && <span className="cn-card-addr">{e.address}</span>}
                    </span>
                  </p>
                )}
                {e.dressCode && (
                  <p className="cn-card-row">
                    <InfoGlyph icon="dress" className="icon" />
                    <span>{e.dressCode}</span>
                  </p>
                )}
                {e.description && <p className="cn-card-desc">{e.description}</p>}
                <EventActions event={e} />
              </div>
            </article>
          </li>
        ))}
      </ol>
    </Section>
  );
}
