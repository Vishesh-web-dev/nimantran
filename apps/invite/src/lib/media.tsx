import type { MediaRef } from '@nimantran/shared';
import { useState, type ImgHTMLAttributes } from 'react';

/** Image from a MediaRef with focal point, lazy loading and a soft fade-in. */
export function Img({
  media,
  alt,
  eager,
  className,
  style,
  ...rest
}: { media: MediaRef | null | undefined; alt?: string; eager?: boolean } & Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'>) {
  const [loaded, setLoaded] = useState(false);
  if (!media?.url) return null;
  return (
    <img
      src={media.url}
      alt={alt ?? media.alt ?? ''}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
      onLoad={() => setLoaded(true)}
      className={className}
      style={{
        objectPosition: `${media.focalX ?? 50}% ${media.focalY ?? 50}%`,
        opacity: loaded ? 1 : 0,
        transition: 'opacity .9s ease',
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
