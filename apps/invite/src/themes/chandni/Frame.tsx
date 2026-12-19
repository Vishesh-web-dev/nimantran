import type { FrameProps } from '../../experience/context';
import { archMask, archPath } from '../../ornaments/arch';
import { Sparkle } from './art';

const W = 300;
const H = 400;
const MASK = archMask(W, H, { spring: W / 2 });
const OUTER = archPath(W + 24, H + 24, { x: -12, y: -12, spring: W / 2 + 12 });
const INNER = archPath(W, H, { spring: W / 2 });

/** Moon-halo frames: a gold hairline, a soft glow behind, and a crescent riding the top. */
export function ChandniFrame({ children, shape = 'arch', className = '', reveal }: FrameProps) {
  if (shape === 'circle') {
    return (
      <div className={`cn-frame cn-frame-circle ${className}`} data-reveal={reveal ? 'zoom' : undefined}>
        <span className="cn-frame-glow" aria-hidden />
        <div className="cn-frame-img">{children}</div>
        <svg className="cn-frame-ring" viewBox="0 0 100 100" aria-hidden focusable="false">
          <circle cx="50" cy="50" r="49" fill="none" stroke="#d8b26e" strokeWidth="0.9" />
          <circle cx="50" cy="50" r="46.2" fill="none" stroke="#d8b26e" strokeWidth="0.35" opacity="0.7" />
        </svg>
        <span className="cn-frame-orbit" aria-hidden>
          <Sparkle className="cn-frame-orbit-star" />
        </span>
      </div>
    );
  }
  if (shape === 'rect') {
    return (
      <div className={`cn-frame cn-frame-rect ${className}`} data-reveal={reveal ? 'clip-up' : undefined}>
        <div className="cn-frame-img">{children}</div>
        <Sparkle className="cn-frame-spark cn-frame-spark-a" />
        <Sparkle className="cn-frame-spark cn-frame-spark-b" />
      </div>
    );
  }
  return (
    <div className={`cn-frame cn-frame-arch ${className}`} data-reveal={reveal ? 'clip-arch' : undefined}>
      <span className="cn-frame-glow" aria-hidden />
      <div className="cn-frame-img" style={{ WebkitMaskImage: MASK, maskImage: MASK }}>
        {children}
      </div>
      <svg className="cn-frame-line" viewBox={`-14 -40 ${W + 28} ${H + 54}`} preserveAspectRatio="none" aria-hidden focusable="false">
        <path d={OUTER} fill="none" stroke="#d8b26e" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
        <path d={INNER} fill="none" stroke="#d8b26e" strokeWidth="0.8" opacity="0.7" vectorEffect="non-scaling-stroke" />
      </svg>
      <svg className="cn-frame-crescent" viewBox="0 0 60 40" aria-hidden focusable="false">
        <path d="M30 4a15 15 0 1 0 5.5 28A11.5 11.5 0 1 1 30 4z" fill="#d8b26e" />
        <path d="m42 12 1.5 3.4 3.7.3-2.8 2.4.9 3.6-3.3-2-3.3 2 .9-3.6-2.8-2.4 3.7-.3z" fill="#f3ead3" />
      </svg>
    </div>
  );
}
