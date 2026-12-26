import type { FrameProps } from '../../experience/context';
import { archMask, archPath } from '../../ornaments/arch';

const W = 300;
const H = 426;
const B = 16;
const PAD = 8;
const VW = W + 2 * B + 2 * PAD;
const VH = H + 2 * B + 2 * PAD;
const INNER_OPT = { x: B + PAD, y: B + PAD, spring: 272 } as const;
const INNER = archPath(W, H, INNER_OPT);
const OUTER = archPath(W + 2 * B, H + 2 * B, { x: PAD, y: PAD, spring: 290 });
const RULE = archPath(W + 2 * B + 2 * PAD - 6, H + 2 * B + 2 * PAD - 6, { x: 3, y: 3, spring: 298 });
const MASK = archMask(W, H, { spring: 272 });
const pct = (n: number, d: number) => `${(n / d) * 100}%`;

/** Mihrab frame: pointed arch photo inside a gold band of inlaid stars, with a fine outer rule. */
export function NoorFrame({ children, shape = 'arch', className = '', reveal }: FrameProps) {
  if (shape !== 'arch') {
    return (
      <div className={`nr-frame-rect ${shape === 'circle' ? 'is-circle' : ''} ${className}`} data-reveal={reveal ? (shape === 'circle' ? 'clip-circle' : 'clip-up') : undefined}>
        <div className="nr-frame-rect-img">{children}</div>
      </div>
    );
  }
  return (
    <div className={`nr-frame ${className}`} data-reveal={reveal ? 'frame' : undefined}>
      <div
        className="nr-frame-img"
        data-frame-clip="up"
        style={{
          left: pct(B + PAD, VW),
          top: pct(B + PAD, VH),
          width: pct(W, VW),
          height: pct(H, VH),
          WebkitMaskImage: MASK,
          maskImage: MASK,
        }}
      >
        {children}
      </div>
      <svg className="nr-frame-line" viewBox={`0 0 ${VW} ${VH}`} aria-hidden focusable="false">
        <path d={`${OUTER}${INNER}`} fill="url(#nr-band-pat)" fillRule="evenodd" data-frame-fade />
        <g data-frame-draw>
          <path d={OUTER} fill="none" stroke="#f0d59a" strokeWidth="1.3" />
          <path d={INNER} fill="none" stroke="#f0d59a" strokeWidth="1.3" />
          <path d={RULE} fill="none" stroke="#b8924a" strokeWidth=".9" opacity=".8" />
        </g>
      </svg>
    </div>
  );
}
