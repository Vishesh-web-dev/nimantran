import type { MediaRef } from '@nimantran/shared';
import { useLayoutEffect, useRef, useState, type ImgHTMLAttributes } from 'react';

/** Image from a MediaRef with focal point, lazy loading and a soft fade-in. */
export function Img({
  media,
  alt,
  eager,
  className,
  style,
  ...rest
}: { media: MediaRef | null | undefined; alt?: string; eager?: boolean } & Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'>) {
  const ref = useRef<HTMLImageElement>(null);
  // 'cached': already decoded when mounted, so show it at once (no fade, no flash).
  const [state, setState] = useState<'loading' | 'loaded' | 'cached'>('loading');
  const url = media?.url;
  useLayoutEffect(() => {
    const img = ref.current;
    setState(img?.complete && img.naturalWidth > 0 ? 'cached' : 'loading');
  }, [url]);
  if (!url) return null;
  return (
    <img
      ref={ref}
      src={url}
      alt={alt ?? media.alt ?? ''}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
      onLoad={() => setState((s) => (s === 'cached' ? s : 'loaded'))}
      className={className}
      style={{
        objectPosition: `${media.focalX ?? 50}% ${media.focalY ?? 50}%`,
        opacity: state === 'loading' ? 0 : 1,
        transition: state === 'loaded' ? 'opacity .7s ease' : 'none',
        ...style,
      }}
      {...rest}
    />
  );
}

export function lines(text: string): string[] {
  return text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
}
