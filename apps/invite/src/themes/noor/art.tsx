import type { CSSProperties } from 'react';
import { archPath } from '../../ornaments/arch';

const r2 = (n: number) => Math.round(n * 100) / 100;

/** Closed star polygon with `n` points: outer radius R, inner radius R * ratio. */
export function starPath(cx: number, cy: number, R: number, ratio = 0.6, rot = 0, n = 8): string {
  let d = '';
  for (let i = 0; i < n * 2; i++) {
    const a = ((rot - 90) * Math.PI) / 180 + (i * Math.PI) / n;
    const rad = i % 2 === 0 ? R : R * ratio;
    d += `${i ? 'L' : 'M'}${r2(cx + rad * Math.cos(a))} ${r2(cy + rad * Math.sin(a))}`;
  }
  return `${d}Z`;
}

/** Open outline of an arch (no closing edge), for strokes. */
export function archLine(w: number, h: number, o: Parameters<typeof archPath>[2]): string {
  return archPath(w, h, o).replace(/Z$/, '');
}

export const GOLD = '#b8924a';
export const GOLD_LIGHT = '#f0d59a';

const TILE_HOLE = starPath(50, 50, 41, 0.56);
const TILE_LINE = starPath(50, 50, 46.5, 0.56);
const DIAMOND = (x: number, y: number) => `M${x} ${y - 12}L${x + 12} ${y}L${x} ${y + 12}L${x - 12} ${y}Z`;
const TILE_PATH = `M0 0H100V100H0Z${TILE_HOLE}${DIAMOND(0, 0)}${DIAMOND(100, 0)}${DIAMOND(0, 100)}${DIAMOND(100, 100)}`;
const BAND_STAR = starPath(10, 10, 7, 0.55);

/** Shared gradients, the jaali tile and the pool filter. Rendered once in the intro and in the hero. */
export function NoorDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden focusable="false">
      <defs>
        <radialGradient id="nr-glow">
          <stop offset="0" stopColor="#ffd88a" stopOpacity=".55" />
          <stop offset=".45" stopColor="#f0a74a" stopOpacity=".18" />
          <stop offset="1" stopColor="#f0a74a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="nr-glass" cx=".5" cy=".55" r=".62">
          <stop offset="0" stopColor="#fff4cf" />
          <stop offset=".5" stopColor="#f7bd57" />
          <stop offset="1" stopColor="#b8651f" />
        </radialGradient>
        <radialGradient id="nr-niche" cx=".5" cy=".62" r=".7">
          <stop offset="0" stopColor="#ffe3a0" />
          <stop offset=".45" stopColor="#e8a548" />
          <stop offset="1" stopColor="#5b3d17" />
        </radialGradient>
        <linearGradient id="nr-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f4dea6" />
          <stop offset=".5" stopColor="#b8924a" />
          <stop offset="1" stopColor="#8a6a2c" />
        </linearGradient>
        <linearGradient id="nr-marble" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6f7f0" />
          <stop offset=".55" stopColor="#e4e7da" />
          <stop offset="1" stopColor="#cfd5c6" />
        </linearGradient>
        <g id="nr-tile">
          <path d={TILE_PATH} fill="url(#nr-marble)" fillRule="evenodd" />
          <path d={TILE_LINE} fill="none" stroke="#b8924a" strokeWidth=".9" opacity=".75" />
          <path d={TILE_HOLE} fill="none" stroke="#8a6a2c" strokeWidth="1.6" opacity=".35" transform="translate(.8 1.2)" />
        </g>
        <pattern id="nr-band-pat" width="20" height="20" patternUnits="userSpaceOnUse">
          <rect width="20" height="20" fill="#b8924a" />
          <path d={BAND_STAR} fill="#0d3b31" />
          <circle cx="10" cy="10" r="1.6" fill="#f0d59a" />
        </pattern>
        <filter id="nr-water" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.006 0.07" numOctaves="2" seed="4" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  );
}

/** A Moroccan / Mughal lantern (fanoos): chain, cap, glowing glass, filigree and a drop. */
export function Fanoos({
  chain = 40,
  className,
  style,
  nested,
}: {
  chain?: number;
  className?: string;
  style?: CSSProperties;
  nested?: { x: number; y: number; width: number };
}) {
  const H = chain + 150;
  const pos = nested ? { x: nested.x, y: nested.y, width: nested.width, height: (nested.width * H) / 80 } : {};
  return (
    <svg className={className} style={style} viewBox={`0 0 80 ${H}`} aria-hidden focusable="false" overflow="visible" {...pos}>
      <ellipse className="nr-lamp-glow" cx="40" cy={chain + 66} rx="62" ry="66" fill="url(#nr-glow)" />
      <path d={`M40 0V${chain}`} stroke="#d2ad62" strokeWidth="2" strokeDasharray="3.2 2" fill="none" />
      <g transform={`translate(0 ${chain})`}>
        <circle cx="40" cy="1" r="3.4" fill="none" stroke="#d2ad62" strokeWidth="1.6" />
        <path d="M25 26C25 14 34 9 40 4C46 9 55 14 55 26Z" fill="url(#nr-gold)" />
        <rect x="21" y="25" width="38" height="6" rx="2" fill="url(#nr-gold)" />
        <path d="M24 31H56C64 51 66 79 56 99L40 126L24 99C14 79 16 51 24 31Z" fill="url(#nr-glass)" stroke="#d9b668" strokeWidth="2" />
        <path d="M40 31V126M32 31C26 62 30 96 40 126M48 31C54 62 50 96 40 126" fill="none" stroke="#7a5420" strokeWidth="1.3" opacity=".7" />
        <path d={starPath(40, 66, 13, 0.52)} fill="#7a3d12" opacity=".5" />
        <path d="M27 50H53M25 84H55" stroke="#7a5420" strokeWidth="1.2" opacity=".6" />
        <path d="M40 126V134" stroke="#d2ad62" strokeWidth="2" />
        <circle cx="40" cy="138" r="4.2" fill="url(#nr-gold)" />
        <path d="M40 142.4L36.5 150H43.5Z" fill="#d2ad62" />
      </g>
    </svg>
  );
}

const MIH_W = 300;
const MIH_H = 470;
const MIH_OUT = archPath(MIH_W, MIH_H, { spring: 262 });
const MIH_IN = archPath(196, 372, { x: 52, y: 84, spring: 196 });
const MIH_IN2 = archLine(180, 362, { x: 60, y: 94, spring: 184 });

/** The mihrab of the courtyard: a pointed niche glowing from within, a lamp in it. */
export function Mihrab({ className, lamp = true }: { className?: string; lamp?: boolean }) {
  return (
    <svg className={className} viewBox={`0 0 ${MIH_W} ${MIH_H}`} aria-hidden focusable="false">
      <path d={MIH_OUT} fill="#0c2a23" stroke="url(#nr-gold)" strokeWidth="3" />
      <path d={archLine(MIH_W - 22, MIH_H, { x: 11, y: 11, spring: 252 })} fill="none" stroke="#b8924a" strokeWidth="1" opacity=".7" />
      {[130, 170, 210, 250, 290, 330, 370, 410].map((y) => (
        <g key={y}>
          <path d={starPath(26, y, 9, 0.56)} fill="none" stroke="#b8924a" strokeWidth="1.1" opacity=".75" />
          <path d={starPath(274, y, 9, 0.56)} fill="none" stroke="#b8924a" strokeWidth="1.1" opacity=".75" />
        </g>
      ))}
      <path d={MIH_IN} fill="url(#nr-niche)" stroke="url(#nr-gold)" strokeWidth="2.6" />
      <path d={MIH_IN2} fill="none" stroke="#7a5420" strokeWidth="1.4" opacity=".55" />
      <path d={starPath(150, 118, 15, 0.56)} fill="#7a3d12" opacity=".35" />
      <path d="M52 456H248" stroke="#b8924a" strokeWidth="1" opacity=".6" />
      {lamp && <Fanoos chain={84} nested={{ x: 105, y: 84, width: 90 }} />}
    </svg>
  );
}

/** A flat star for light patterns. */
export function LightStar({ className, size = 120, style }: { className?: string; size?: number; style?: CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="-60 -60 120 120" width={size} height={size} aria-hidden focusable="false">
      <path d={starPath(0, 0, 54, 0.56)} fill="#ffd993" />
      <path d={starPath(0, 0, 26, 0.56, 22.5)} fill="#fff1c9" opacity=".7" />
    </svg>
  );
}

/** Tiny star flourish with rules; draws itself. */
export function StarFlourish({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 160 30" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" data-draw data-duration="1.8" aria-hidden focusable="false">
      <path d="M6 15H58" />
      <path d="M102 15H154" />
      <path d={starPath(80, 15, 13, 0.56)} />
      <path d="M64 15l3.2-3.2L70.4 15l-3.2 3.2zM89.6 15l3.2-3.2L96 15l-3.2 3.2z" />
    </svg>
  );
}

const RO = (a: number, r: number) => {
  const t = ((a - 90) * Math.PI) / 180;
  return [r2(r * Math.cos(t)), r2(r * Math.sin(t))] as const;
};

const PETALS = Array.from({ length: 8 }, (_, k) => {
  const a = k * 45;
  const [x0, y0] = RO(a, 98);
  const [cx1, cy1] = RO(a - 9, 120);
  const [x1, y1] = RO(a, 140);
  const [cx2, cy2] = RO(a + 9, 120);
  return `M${x0} ${y0}Q${cx1} ${cy1} ${x1} ${y1}Q${cx2} ${cy2} ${x0} ${y0}Z`;
});

/** A sixteen-fold geometric rosette. All strokes, so it can draw itself. */
export function Rosette({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="-150 -150 300 300" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round" data-draw data-duration="3.2" aria-hidden focusable="false">
      <circle r="147" />
      <circle r="142" opacity=".55" />
      <path d={starPath(0, 0, 138, 0.7654)} />
      <path d={starPath(0, 0, 138, 0.7654, 22.5)} />
      {PETALS.map((d, i) => (
        <path key={i} d={d} opacity=".8" />
      ))}
      <path d={starPath(0, 0, 104, 0.8, 0, 16)} opacity=".7" />
      <circle r="96" />
      <path d={starPath(0, 0, 93, 0.62, 22.5)} opacity=".55" />
      <circle r="88" opacity=".6" />
    </svg>
  );
}
