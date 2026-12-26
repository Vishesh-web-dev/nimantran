import type { Person } from '@nimantran/shared';
import { useRef } from 'react';
import { gsap, prefersReducedMotion, ScrollTrigger, splitLetters, useGSAP } from '../../engine/gsap';
import { useExperience, type SectionProps } from '../../experience/context';
import { Img } from '../../lib/media';
import { InfoGlyph } from '../../ornaments/icons';
import { Couple } from '../../sections/basic';
import { MarigoldString, LotusFlourish } from './art';
import { HaveliFrame } from './Frame';

/**
 * "Meet the couple" as a walk along the haveli wall: the page pins and
 * scrolling moves sideways past two jharokha windows, one for each of them.
 */
export function HaveliWalk(props: SectionProps) {
  const { content, mode } = useExperience();
  if (mode === 'preview' || prefersReducedMotion()) return <Couple {...props} />;
  const { bride, groom, order } = content.couple;
  const people: Array<[Person, string]> = order === 'bride-first' ? [[bride, 'The bride'], [groom, 'The groom']] : [[groom, 'The groom'], [bride, 'The bride']];
  return <Walk people={people} tone={props.tone} />;
}

function Walk({ people, tone }: { people: Array<[Person, string]>; tone: 'a' | 'b' }) {
  const { t } = useExperience();
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const t = track.current;
      if (!t || !root.current) return;
      const distance = () => t.scrollWidth - window.innerWidth;
      // Progress values where each panel sits centred on screen.
      const stops = () =>
        gsap.utils
          .toArray<HTMLElement>('.hv-walk-panel', t)
          .map((p) => gsap.utils.clamp(0, 1, (p.offsetLeft - (window.innerWidth - p.offsetWidth) / 2) / distance()));
      const move = gsap.to(t, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.9,
          snap: { snapTo: (v: number) => gsap.utils.snap(stops(), v), duration: { min: 0.3, max: 0.9 }, delay: 0.08, ease: 'power2.inOut' },
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      });
      const q = gsap.utils.selector(root);
      gsap.to(q('.hv-walk-wall'), { xPercent: -8, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: () => `+=${distance()}`, scrub: true } });
      q('.hv-walk-person').forEach((panel) => {
        const name = panel.querySelector('.hv-walk-name');
        const letters = name ? splitLetters(name) : null;
        const st = { containerAnimation: move, trigger: panel, start: 'left 72%', toggleActions: 'play none none reverse' } as const;
        const tl = gsap.timeline({ scrollTrigger: st });
        tl.fromTo(panel.querySelector('.hv-jharokha-img'), { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'ceremony' })
          .from(panel.querySelector('.hv-jharokha-line'), { autoAlpha: 0, y: 30, duration: 1 }, 0)
          .from(panel.querySelectorAll('.hv-walk-ladi'), { yPercent: -100, duration: 1.4, ease: 'elastic.out(1, 0.5)', stagger: 0.08 }, 0.2);
        if (letters) tl.from(letters, { yPercent: 110, stagger: 0.05, duration: 1 }, 0.35);
        tl.from(panel.querySelectorAll('.hv-walk-copy > :not(.hv-walk-name)'), { autoAlpha: 0, y: 18, stagger: 0.1, duration: 0.8 }, 0.6);
      });
      gsap.from(q('.hv-walk-intro > *'), { autoAlpha: 0, y: 30, stagger: 0.12, duration: 1, scrollTrigger: { trigger: root.current, start: 'top 70%', once: true } });
      ScrollTrigger.refresh();
    },
    { scope: root },
  );

  return (
    <section id="sec-couple" className="sec hv-walk" data-tone={tone} ref={root}>
      <div className="hv-walk-wall" aria-hidden />
      <div className="hv-walk-track" ref={track}>
        <div className="hv-walk-panel hv-walk-intro">
          <LotusFlourish className="sec-flourish" />
          <h2 className="sec-title">{t('Meet the couple')}</h2>
          <p className="sec-sub">{t('Two families, one courtyard, and a lifetime of stories.')}</p>
          <p className="hv-walk-hint" aria-hidden>
            {t('Keep scrolling')} <InfoGlyph icon="right" className="icon" />
          </p>
        </div>
        {people.map(([p, role], i) => (
          <article className="hv-walk-panel hv-walk-person" key={role} data-i={i}>
            <div className="hv-walk-frame">
              <MarigoldString className="hv-walk-ladi hv-walk-ladi-l" count={10} />
              <MarigoldString className="hv-walk-ladi hv-walk-ladi-r" count={10} />
              <HaveliFrame shape="arch">
                {p.photo?.url ? <Img media={p.photo} alt={p.fullName || p.name} /> : <div className="hv-hero-fallback" />}
              </HaveliFrame>
            </div>
            <div className="hv-walk-copy">
              <p className="hv-walk-role">{t(role)}</p>
              <h3 className="hv-walk-name">{p.name || t(role)}</h3>
              {p.fullName && p.fullName !== p.name && <p className="hv-walk-full">{p.fullName}</p>}
              {p.parents && <p className="hv-walk-parents">{p.parents}</p>}
              {p.about && <p className="hv-walk-about">{p.about}</p>}
              {p.instagram && (
                <a className="link hv-walk-ig" href={`https://instagram.com/${p.instagram.replace(/^@/, '')}`} target="_blank" rel="noreferrer">
                  @{p.instagram.replace(/^@/, '')}
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
