import type { FrameProps } from '../../experience/context';

const W = 300;
const H = 420;
// Gopuram-style stepped arch: three shoulders, then a domed crown.
const PATH = 'M0 420V132H20V98H48V66H84Q150 0 216 66H252V98H280V132H300V420Z';
const MASK = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${W} ${H}' preserveAspectRatio='none'><path d='${PATH}' fill='black'/></svg>`,
)}")`;

/** Temple-gate frame: stepped gopuram arch in gold with a kalasam finial; circle and rect variants. */
export function MangalamFrame({ children, shape = 'arch', className = '', reveal }: FrameProps) {
  if (shape !== 'arch') {
    return (
      <div className={`mg-frame-rect ${shape === 'circle' ? 'is-circle' : ''} ${className}`} data-reveal={reveal ? (shape === 'circle' ? 'clip-circle' : 'clip-up') : undefined}>
        <div className="mg-frame-rect-img">{children}</div>
      </div>
    );
  }
  return (
    <div className={`mg-gate ${className}`} data-reveal={reveal ? 'frame' : undefined}>
      <div className="mg-gate-img" data-frame-clip="up" style={{ WebkitMaskImage: MASK, maskImage: MASK }}>
        {children}
      </div>
      <svg className="mg-gate-line" viewBox="-16 -64 332 504" preserveAspectRatio="none" aria-hidden>
        <g data-frame-draw>
          <path d={PATH} fill="none" stroke="#8a5c12" strokeWidth="9" strokeLinejoin="round" />
          <path d={PATH} fill="none" stroke="url(#mg-brass)" strokeWidth="6" strokeLinejoin="round" />
          <path d={PATH} fill="none" stroke="#fbe7a3" strokeWidth="1.2" strokeLinejoin="round" />
        </g>
        {[[20, 132], [48, 98], [84, 66], [216, 66], [252, 98], [280, 132]].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="4.6" fill="#fbe7a3" stroke="#6b440a" strokeWidth="1.2" data-frame-pop="spin" />
        ))}
        <g data-frame-pop="drop">
        <g transform="translate(150 31)">
          <path d="M-22 4C-22-8-10-14 0-14S22-8 22 4z" fill="url(#mg-brass-v)" stroke="#6b440a" strokeWidth="1.3" />
          <path d="M-8 -14C-8-24-4-28 0-34c4 6 8 10 8 20z" fill="url(#mg-brass-v)" stroke="#6b440a" strokeWidth="1.3" />
          <circle cy="-38" r="3.6" fill="#fbe7a3" stroke="#6b440a" strokeWidth="1.1" />
        </g>
        </g>
        <g data-frame-pop="rise">
          <path d={`M-14 ${H}h${W + 28}v13h-${W + 28}z`} fill="url(#mg-brass-v)" stroke="#6b440a" strokeWidth="1.2" />
          <path d={`M-4 ${H + 13}h${W + 8}v8h-${W + 8}z`} fill="#8a5c12" />
        </g>
      </svg>
    </div>
  );
}
