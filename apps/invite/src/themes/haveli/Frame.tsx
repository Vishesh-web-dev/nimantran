import type { FrameProps } from '../../experience/context';
import { archMask, archPath } from '../../ornaments/arch';

const W = 300;
const H = 416;
const OPT = { spring: 150, lobes: 3 } as const;
const MASK = archMask(W, H, OPT);
const LINE = archPath(W, H, OPT);

/** Jharokha window frame: cusped arch photo with a sandstone outline, dome and balcony ledge. */
export function HaveliFrame({ children, shape = 'arch', className = '', reveal }: FrameProps) {
  if (shape !== 'arch') {
    return (
      <div className={`hv-frame-rect ${shape === 'circle' ? 'is-circle' : ''} ${className}`} data-reveal={reveal ? 'clip-up' : undefined}>
        <div className="hv-frame-rect-img">{children}</div>
      </div>
    );
  }
  return (
    <div className={`hv-jharokha ${className}`} data-reveal={reveal ? 'frame' : undefined}>
      <div className="hv-jharokha-img" data-frame-clip="up" style={{ WebkitMaskImage: MASK, maskImage: MASK }}>
        {children}
      </div>
      <svg className="hv-jharokha-line" viewBox={`-14 -44 ${W + 28} ${H + 70}`} preserveAspectRatio="none" aria-hidden>
        <g data-frame-draw>
          <path d={LINE} fill="none" stroke="#c98f4a" strokeWidth="7" />
          <path d={LINE} fill="none" stroke="#f3d199" strokeWidth="1.4" />
        </g>
        <g data-frame-pop="drop">
        <g transform={`translate(${W / 2} -8)`}>
          <path d="M-30 4c0-20 13-30 30-30s30 10 30 30z" fill="#d9a35d" stroke="#9c5f24" strokeWidth="1.5" />
          <path d="M-36 4h72v6h-72z" fill="#b97a35" />
          <path d="M0-26v-10" stroke="#9c5f24" strokeWidth="2" />
          <circle cy="-38" r="3.5" fill="#d8a23e" />
        </g>
        </g>
        <g data-frame-pop="rise">
        <g transform={`translate(0 ${H})`}>
          <path d={`M-12 0h${W + 24}v10h-${W + 24}z`} fill="#c98f4a" stroke="#9c5f24" strokeWidth="1.2" />
          {[0.12, 0.37, 0.63, 0.88].map((t) => (
            <path key={t} d={`M${W * t - 7} 10h14l-3 12h-8z`} fill="#b97a35" stroke="#9c5f24" strokeWidth="1" />
          ))}
        </g>
        </g>
      </svg>
    </div>
  );
}
