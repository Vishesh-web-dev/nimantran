import Lenis from 'lenis';
import { createContext, useContext, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { gsap, prefersReducedMotion, ScrollTrigger } from './gsap';

interface ScrollApi {
  scrollTo(target: string | HTMLElement | number, opts?: { offset?: number; immediate?: boolean }): void;
  stop(): void;
  start(): void;
}

const ScrollContext = createContext<ScrollApi>({
  scrollTo: (target) => {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    if (typeof el === 'number') window.scrollTo({ top: el, behavior: 'smooth' });
    else el?.scrollIntoView({ behavior: 'smooth' });
  },
  stop: () => undefined,
  start: () => undefined,
});

export const useScroll = () => useContext(ScrollContext);

/**
 * Lenis smooth scrolling driven by GSAP's ticker (one frame loop for both),
 * with ScrollTrigger updated on every Lenis scroll. Touch devices keep native
 * scrolling (Lenis' default), which is smoother on budget phones.
 */
export function SmoothScroll({ children, locked }: { children: ReactNode; locked?: boolean }) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const lenis = new Lenis({ autoRaf: false, lerp: 0.085, wheelMultiplier: 0.9 });
    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    const lenis = lenisRef.current;
    document.documentElement.classList.toggle('scroll-locked', Boolean(locked));
    if (locked) lenis?.stop();
    else lenis?.start();
  }, [locked]);

  const api = useMemo<ScrollApi>(
    () => ({
      scrollTo(target, opts) {
        const lenis = lenisRef.current;
        if (lenis) {
          lenis.scrollTo(target, { offset: opts?.offset ?? 0, immediate: opts?.immediate, duration: 1.6 });
          return;
        }
        const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
        if (typeof el === 'number') window.scrollTo({ top: el, behavior: opts?.immediate ? 'auto' : 'smooth' });
        else if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + (opts?.offset ?? 0), behavior: opts?.immediate ? 'auto' : 'smooth' });
      },
      stop: () => lenisRef.current?.stop(),
      start: () => lenisRef.current?.start(),
    }),
    [],
  );

  return <ScrollContext.Provider value={api}>{children}</ScrollContext.Provider>;
}
