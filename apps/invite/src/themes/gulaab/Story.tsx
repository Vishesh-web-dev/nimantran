import { useRef } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '../../engine/gsap';
import { useExperience, useTheme, type SectionProps } from '../../experience/context';
import { Img } from '../../lib/media';
import { DEFAULT_TITLES, Section, SectionHead } from '../../sections/kit';

/** Editorial timeline: oversized years, a rose-coloured rail that fills as you scroll. */
export function GulaabStory({ tone }: SectionProps) {
  const { t, content } = useExperience();
  const { Frame } = useTheme();
  const list = useRef<HTMLOListElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !list.current) return;
      gsap.fromTo(
        list.current.querySelector('.gl-rail-fill'),
        { scaleY: 0 },
        { scaleY: 1, ease: 'none', transformOrigin: '50% 0', scrollTrigger: { trigger: list.current, start: 'top 70%', end: 'bottom 60%', scrub: 0.5 } },
      );
    },
    { scope: list, dependencies: [content.story.items.length] },
  );

  return (
    <Section id="story" tone={tone} className="gl-story-sec">
      <SectionHead title={content.story.title || t(DEFAULT_TITLES.story)} />
      <ol className="gl-story" ref={list}>
        <span className="gl-rail" aria-hidden>
          <span className="gl-rail-fill" />
        </span>
        {content.story.items.map((item, i) => {
          const year = /\b(1[89]|20)\d{2}\b/.exec(item.date)?.[0] ?? '';
          return (
            <li className="gl-st" key={i} data-side={i % 2 ? 'r' : 'l'}>
              <span className="gl-st-dot" aria-hidden />
              {year && (
                <span className="gl-st-year" aria-hidden data-reveal="fade">
                  {year}
                </span>
              )}
              <div className="gl-st-copy" data-reveal="rise">
                {item.date && <p className="gl-st-date">{item.date}</p>}
                {item.title && <h3 className="gl-st-title">{item.title}</h3>}
                {item.text && <p className="gl-st-text">{item.text}</p>}
              </div>
              {item.image?.url && (
                <div className="gl-st-media">
                  <Frame shape={i % 2 ? 'rect' : 'arch'} reveal>
                    <Img media={item.image} alt={item.title} />
                  </Frame>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </Section>
  );
}
