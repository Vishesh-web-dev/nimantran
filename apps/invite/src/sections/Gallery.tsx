import type { MediaRef } from '@nimantran/shared';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useExperience, type SectionProps } from '../experience/context';
import { gsap } from '../engine/gsap';
import { useScroll } from '../engine/SmoothScroll';
import { Img } from '../lib/media';
import { InfoGlyph } from '../ornaments/icons';
import { DEFAULT_TITLES, Section, SectionHead } from './kit';

export interface Slide {
  media: MediaRef;
  caption: string;
}

/** Full-screen viewer: swipe, arrow keys, Escape. Pauses page scrolling while open. */
export function Lightbox({ slides, index, onClose, onIndex }: { slides: Slide[]; index: number; onClose(): void; onIndex(i: number): void }) {
  const { t } = useExperience();
  const scroll = useScroll();
  const imgRef = useRef<HTMLImageElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const slide = slides[index];
  const go = useCallback((d: number) => onIndex((index + d + slides.length) % slides.length), [index, slides.length, onIndex]);

  useEffect(() => {
    scroll.stop();
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', key);
    return () => {
      scroll.start();
      document.documentElement.style.overflow = prevOverflow;
      window.removeEventListener('keydown', key);
    };
  }, [scroll, onClose, go]);

  useEffect(() => {
    if (imgRef.current) gsap.fromTo(imgRef.current, { autoAlpha: 0, scale: 0.96 }, { autoAlpha: 1, scale: 1, duration: 0.6 });
  }, [index]);

  if (!slide) return null;
  return createPortal(
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={t('Photo viewer')}>
      <div
        className="lightbox-stage"
        onPointerDown={(e) => (start.current = { x: e.clientX, y: e.clientY })}
        onPointerUp={(e) => {
          const s = start.current;
          start.current = null;
          if (!s) return;
          const dx = e.clientX - s.x;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - s.y)) go(dx < 0 ? 1 : -1);
        }}
      >
        <img ref={imgRef} src={slide.media.url} alt={slide.caption || slide.media.alt || ''} />
        <button type="button" className="lightbox-btn lightbox-close" onClick={onClose} aria-label={t('Close')}>
          <InfoGlyph icon="close" />
        </button>
      </div>
      <div className="lightbox-bar">
        <button type="button" className="lightbox-btn" onClick={() => go(-1)} aria-label={t('Previous photo')}>
          <InfoGlyph icon="left" />
        </button>
        <p>
          {slide.caption || t('{n} of {total}', { n: index + 1, total: slides.length })}
        </p>
        <button type="button" className="lightbox-btn" onClick={() => go(1)} aria-label={t('Next photo')}>
          <InfoGlyph icon="right" />
        </button>
      </div>
    </div>,
    document.body,
  );
}

export function useLightbox(slides: Slide[]) {
  const [open, setOpen] = useState<number | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const node =
    open === null ? null : <Lightbox slides={slides} index={open} onClose={close} onIndex={(i) => setOpen(i)} />;
  return { show: setOpen, node };
}

export function Gallery({ tone }: SectionProps) {
  const { t, content } = useExperience();
  const slides = content.gallery.items;
  const box = useLightbox(slides);
  return (
    <Section id="gallery" tone={tone}>
      <SectionHead title={content.gallery.title || t(DEFAULT_TITLES.gallery)} sub={content.gallery.subtitle} />
      <div className="gal">
        {slides.map((s, i) => (
          <button type="button" className="gal-item" key={i} onClick={() => box.show(i)} data-reveal="clip-up" data-delay={String((i % 3) * 0.08)} aria-label={s.caption ? t('Open photo: {caption}', { caption: s.caption }) : t('Open photo {n}', { n: i + 1 })}>
            <Img media={s.media} alt={s.caption} />
            {s.caption && <span className="gal-cap">{s.caption}</span>}
          </button>
        ))}
      </div>
      {box.node}
    </Section>
  );
}
