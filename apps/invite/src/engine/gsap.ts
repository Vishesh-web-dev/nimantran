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

export { gsap, ScrollTrigger, SplitText, DrawSVGPlugin, MotionPathPlugin, useGSAP };
