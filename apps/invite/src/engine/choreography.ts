import { gsap, prefersReducedMotion, ScrollTrigger, SplitText } from './gsap';

/**
 * Attribute-driven scroll choreography shared by every template. Sections
 * declare intent in markup; one pass wires the ScrollTriggers:
 *
 *   data-split="lines|words|chars"   text rises out of a mask, line by line
 *   data-reveal="fade|rise|zoom|clip-up|clip-arch|clip-circle"   one-shot reveal
 *   data-stagger                     children of this element reveal in sequence
 *   data-parallax="0.2"              moves at a different speed while in view (+ = slower)
 *   data-draw                        SVG strokes inside draw themselves on enter
 *   data-draw-scrub                  …or scrub with scroll
 *   data-scale-in                    image scales 1.18 → 1 while scrolling through
 *   data-delay="0.2"                 extra delay for one-shot reveals
 *
 * Everything is created inside the caller's gsap.context, so reverting the
 * context (component unmount / content change) cleans it all up.
 */
export function choreograph(root: HTMLElement, opts: { split?: boolean } = {}): void {
  if (prefersReducedMotion()) return;
  const split = opts.split ?? true;

  const start = 'top 86%';

  root.querySelectorAll<HTMLElement>('[data-split]').forEach((el) => {
    if (!split) {
      gsap.from(el, { autoAlpha: 0, y: 24, duration: 1, scrollTrigger: { trigger: el, start, once: true } });
      return;
    }
    const type = (el.dataset.split as 'lines' | 'words' | 'chars') || 'lines';
    const delay = Number(el.dataset.delay ?? 0);
    SplitText.create(el, {
      type: type === 'chars' ? 'chars,words,lines' : type === 'words' ? 'words,lines' : 'lines',
      mask: type === 'chars' ? 'lines' : type,
      autoSplit: true,
      onSplit(self) {
        const targets = type === 'chars' ? self.chars : type === 'words' ? self.words : self.lines;
        return gsap.from(targets, {
          yPercent: 110,
          rotate: type === 'chars' ? 6 : 0,
          duration: type === 'chars' ? 1.1 : 1.2,
          stagger: type === 'chars' ? 0.028 : type === 'words' ? 0.05 : 0.1,
          delay,
          ease: 'silk',
          scrollTrigger: { trigger: el, start, once: true },
        });
      },
    });
  });

  root.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
    const kind = el.dataset.reveal || 'rise';
    const delay = Number(el.dataset.delay ?? 0);
    const st = { trigger: el, start, once: true } as const;
    switch (kind) {
      case 'fade':
        gsap.from(el, { autoAlpha: 0, duration: 1.4, delay, scrollTrigger: st });
        break;
      case 'zoom':
        gsap.from(el, { autoAlpha: 0, scale: 0.86, duration: 1.4, delay, scrollTrigger: st });
        break;
      case 'clip-up':
        gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, delay, ease: 'ceremony', clearProps: 'clipPath', scrollTrigger: st });
        break;
      case 'clip-arch':
        gsap.fromTo(
          el,
          { clipPath: 'inset(100% 0% 0% 0% round 50% 50% 0 0)' },
          { clipPath: 'inset(0% 0% 0% 0% round 50% 50% 0 0)', duration: 1.6, delay, ease: 'ceremony', clearProps: 'clipPath', scrollTrigger: st },
        );
        break;
      case 'clip-circle':
        gsap.fromTo(el, { clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(75% at 50% 50%)', duration: 1.6, delay, ease: 'ceremony', clearProps: 'clipPath', scrollTrigger: st });
        break;
      default:
        gsap.from(el, { autoAlpha: 0, y: 40, duration: 1.2, delay, scrollTrigger: st });
    }
  });

  root.querySelectorAll<HTMLElement>('[data-stagger]').forEach((el) => {
    const children = Array.from(el.children);
    if (!children.length) return;
    gsap.from(children, {
      autoAlpha: 0,
      y: 34,
      duration: 1.1,
      stagger: Number(el.dataset.stagger || 0.12),
      scrollTrigger: { trigger: el, start, once: true },
    });
  });

  root.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
    const speed = Number(el.dataset.parallax || 0.2);
    gsap.fromTo(
      el,
      { yPercent: -speed * 50 },
      { yPercent: speed * 50, ease: 'none', scrollTrigger: { trigger: el.parentElement ?? el, start: 'top bottom', end: 'bottom top', scrub: true } },
    );
  });

  root.querySelectorAll<HTMLElement>('[data-scale-in]').forEach((el) => {
    gsap.fromTo(
      el,
      { scale: 1.18 },
      { scale: 1, ease: 'none', scrollTrigger: { trigger: el.parentElement ?? el, start: 'top bottom', end: 'bottom 40%', scrub: true } },
    );
  });

  root.querySelectorAll<SVGElement | HTMLElement>('[data-draw]').forEach((el) => {
    const paths = el.querySelectorAll('path, circle, ellipse, line, polyline, polygon, rect');
    if (!paths.length) return;
    gsap.from(paths, {
      drawSVG: 0,
      duration: Number((el as HTMLElement).dataset?.duration ?? 2.2),
      stagger: 0.04,
      ease: 'ceremony',
      scrollTrigger: { trigger: el, start, once: true },
    });
  });

  root.querySelectorAll<SVGElement | HTMLElement>('[data-draw-scrub]').forEach((el) => {
    const paths = el.querySelectorAll('path, circle, line, polyline');
    gsap.from(paths, {
      drawSVG: 0,
      ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 40%', scrub: 0.6 },
    });
  });

  ScrollTrigger.refresh();
}
