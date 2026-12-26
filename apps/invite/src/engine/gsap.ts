import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, CustomEase, MotionPathPlugin, useGSAP);

// House eases: a soft "silk" settle and a ceremonial slow-in-out for big reveals.
CustomEase.create('silk', 'M0,0 C0.22,0.9 0.32,1 1,1');
CustomEase.create('ceremony', 'M0,0 C0.62,0 0.18,1 1,1');

gsap.defaults({ ease: 'silk', duration: 1 });
ScrollTrigger.config({ ignoreMobileResize: true });

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Scripts whose letters join (Indic, Arabic): cutting them into single letters breaks their shapes. */
export const JOINED_SCRIPT = /[\u0600-\u06FF\u0900-\u0DFF]/;

/** Splits a name for a letter-by-letter entrance; joined scripts split by word instead. */
export function splitLetters(el: Element): Element[] {
  const joined = JOINED_SCRIPT.test(el.textContent ?? '');
  const split = SplitText.create(el, joined ? { type: 'words', mask: 'words' } : { type: 'chars', mask: 'chars' });
  return joined ? split.words : split.chars;
}

export { gsap, ScrollTrigger, SplitText, DrawSVGPlugin, MotionPathPlugin, useGSAP };
