import type { CSSProperties } from 'react';

/* All artwork here is drawn for Gulaab: roses, leaves, sprigs and the wax seal.
   Filled versions (intro, fallback portrait) and line versions (hero, dividers)
   share the same geometry. Line versions fill petals with var(--bg) so that the
   petals in front hide the strokes of the petals behind, like a real pen drawing. */

const PETAL = 'M0 2C-16 -2 -24 -22 -12 -34C-4 -42 12 -42 18 -30C24 -18 14 -2 0 2Z';
const PETAL_B = 'M0 3C-12 0 -22 -16 -15 -30C-8 -42 10 -40 16 -28C21 -16 12 -2 0 3Z';
const LEAF = 'M0 0C6 -13 26 -17 42 -6C28 8 8 10 0 0Z';
const VEIN = 'M3 0C14 -4 27 -5 37 -5';

export type RoseTone = 'deep' | 'blush' | 'line';

/** A rose seen from above, built from petal layers. Draws into a 100-unit box centred on (cx, cy). */
export function Rose({ cx = 0, cy = 0, s = 1, rot = 0, tone = 'line', style }: { cx?: number; cy?: number; s?: number; rot?: number; tone?: RoseTone; style?: CSSProperties }) {
  return (
    <g transform={`translate(${cx} ${cy}) rotate(${rot}) scale(${s})`} className={`gl-rose gl-rose-${tone}`} style={style}>
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <path key={`o${k}`} className="gl-p1" d={k % 2 ? PETAL : PETAL_B} transform={`rotate(${k * 60 + 8})`} />
      ))}
      {[0, 1, 2, 3, 4].map((k) => (
        <path key={`m${k}`} className="gl-p2" d={k % 2 ? PETAL_B : PETAL} transform={`rotate(${k * 72 + 30}) scale(.72)`} />
      ))}
      {[0, 1, 2, 3].map((k) => (
        <path key={`i${k}`} className="gl-p3" d={k % 2 ? PETAL : PETAL_B} transform={`rotate(${k * 90 + 50}) scale(.46)`} />
      ))}
      <path className="gl-swirl" d="M-1 -2C-6 -5 -9 1 -4 5C2 9 9 3 7 -4C5 -11 -6 -12 -11 -5" transform="scale(.62)" />
    </g>
  );
}

/** A closed rosebud on a short stem, pointing up from (x, y). */
export function Bud({ x = 0, y = 0, s = 1, rot = 0 }: { x?: number; y?: number; s?: number; rot?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} className="gl-bud">
      <path className="gl-sepal" d="M0 0C-9 -2 -12 -12 -9 -20C-4 -14 -1 -8 0 0ZM0 0C9 -2 12 -12 9 -20C4 -14 1 -8 0 0Z" />
      <path className="gl-bud-body" d="M0 0C-9 -4 -10 -20 0 -34C10 -20 9 -4 0 0Z" />
      <path className="gl-bud-line" d="M0 -3C-5 -10 -3 -22 1 -30M0 -3C4 -10 5 -18 1 -26" />
    </g>
  );
}

export function Leaf({ x = 0, y = 0, r = 0, s = 1 }: { x?: number; y?: number; r?: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <path className="gl-leaf" d={LEAF} />
      <path className="gl-vein" d={VEIN} />
    </g>
  );
}

/** Seeded wobble so the seal's edge looks poured, not drawn with a compass. */
export function sealPath(cx = 50, cy = 50, r = 40): string {
  const n = 28;
  const pts: Array<[number, number]> = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = 1 + 0.045 * Math.sin(a * 3 + 0.7) + 0.035 * Math.sin(a * 5 + 2.1) + 0.025 * Math.sin(a * 8 + 0.3) + (i % 7 === 2 ? 0.05 : 0);
    pts.push([cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k]);
  }
  const mid = (a: [number, number], b: [number, number]): [number, number] => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const f = (v: number) => Math.round(v * 10) / 10;
  let d = `M${f(mid(pts[n - 1]!, pts[0]!)[0])} ${f(mid(pts[n - 1]!, pts[0]!)[1])}`;
  for (let i = 0; i < n; i++) {
    const p = pts[i]!;
    const m = mid(p, pts[(i + 1) % n]!);
    d += `Q${f(p[0])} ${f(p[1])} ${f(m[0])} ${f(m[1])}`;
  }
  return `${d}Z`;
}

const SEAL = sealPath();

/** Deep-rose wax seal with an embossed monogram. */
export function Seal({ monogram, className }: { monogram: string; className?: string }) {
  const len = monogram.length;
  const size = len <= 3 ? 36 : len <= 5 ? 30 : len <= 7 ? 21 : 16;
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden>
      <defs>
        <radialGradient id="gl-wax" cx="38%" cy="32%" r="80%">
          <stop offset="0" stopColor="#c9506a" />
          <stop offset=".45" stopColor="#9c2f45" />
          <stop offset="1" stopColor="#6c1c30" />
        </radialGradient>
      </defs>
      <path d={SEAL} fill="url(#gl-wax)" />
      <path d={SEAL} fill="none" stroke="#e57a90" strokeOpacity=".35" strokeWidth="1" transform="translate(-.8 -.8)" />
      <circle cx="50" cy="50" r="30" fill="none" stroke="#5c1527" strokeOpacity=".55" strokeWidth="1.6" />
      <circle cx="50" cy="50" r="30" fill="none" stroke="#e57a90" strokeOpacity=".45" strokeWidth="1" transform="translate(.9 .9)" />
      <text x="50" y="50" dy=".34em" textAnchor="middle" fontFamily="Pinyon Script, cursive" fontSize={size} fill="#f2a9b7" fillOpacity=".75" transform="translate(.9 .9)">
        {monogram}
      </text>
      <text x="50" y="50" dy=".34em" textAnchor="middle" fontFamily="Pinyon Script, cursive" fontSize={size} fill="#5e1628">
        {monogram}
      </text>
    </svg>
  );
}

/* ───────── Intro sprigs (filled), tucked behind the envelope ───────── */

export function SprigsTop({ className }: { className?: string }) {
  return (
    <svg className={`gl-fill ${className ?? ''}`} viewBox="0 0 200 180" aria-hidden>
      <path className="gl-stem" d="M120 175C112 130 90 100 70 60" />
      <path className="gl-stem" d="M104 140C126 118 150 108 170 70" />
      <Leaf x={112} y={150} r={-150} s={0.95} />
      <Leaf x={100} y={120} r={-20} s={0.8} />
      <Leaf x={86} y={92} r={-165} s={0.85} />
      <Leaf x={128} y={118} r={-60} s={0.75} />
      <Leaf x={150} y={96} r={-35} s={0.7} />
      <Rose cx={62} cy={52} s={0.8} rot={12} tone="deep" />
      <Rose cx={168} cy={60} s={0.52} rot={-20} tone="blush" />
      <Bud x={30} y={120} s={0.8} rot={-30} />
      <path className="gl-stem" d="M96 150C70 148 48 140 34 122" />
    </svg>
  );
}

export function SprigsSide({ className }: { className?: string }) {
  return (
    <svg className={`gl-fill ${className ?? ''}`} viewBox="0 0 180 200" aria-hidden>
      <path className="gl-stem" d="M10 190C40 150 60 120 96 96C120 80 140 60 150 30" />
      <Leaf x={34} y={162} r={-60} s={0.9} />
      <Leaf x={52} y={140} r={-150} s={0.8} />
      <Leaf x={80} y={112} r={-40} s={0.85} />
      <Leaf x={104} y={92} r={-165} s={0.75} />
      <Leaf x={128} y={66} r={-70} s={0.7} />
      <Rose cx={136} cy={116} s={0.62} rot={30} tone="blush" />
      <Rose cx={150} cy={34} s={0.7} rot={-10} tone="deep" />
      <Bud x={62} y={110} s={0.75} rot={-55} />
    </svg>
  );
}

export function SprigsLow({ className }: { className?: string }) {
  return (
    <svg className={`gl-fill ${className ?? ''}`} viewBox="0 0 160 120" aria-hidden>
      <path className="gl-stem" d="M150 20C120 40 90 40 60 64C40 80 24 92 8 110" />
      <Leaf x={130} y={30} r={20} s={0.8} />
      <Leaf x={104} y={42} r={150} s={0.8} />
      <Leaf x={78} y={52} r={30} s={0.75} />
      <Leaf x={52} y={72} r={160} s={0.7} />
      <Rose cx={30} cy={84} s={0.55} rot={5} tone="deep" />
    </svg>
  );
}

/* ───────── Line botanicals for the hero ───────── */

export function BotanicalLeft({ className }: { className?: string }) {
  return (
    <svg className={`gl-line ${className ?? ''}`} viewBox="0 0 170 440" aria-hidden>
      <path className="gl-stem" d="M86 436C72 372 102 318 80 250C60 188 98 134 64 70" />
      <path className="gl-stem" d="M82 318C108 306 126 286 132 252" />
      <path className="gl-stem" d="M76 214C52 204 36 184 32 154" />
      <Leaf x={86} y={412} r={-30} s={0.9} />
      <Leaf x={78} y={384} r={-155} s={0.85} />
      <Leaf x={90} y={346} r={-20} s={0.8} />
      <Leaf x={84} y={290} r={-160} s={0.9} />
      <Leaf x={78} y={238} r={-15} s={0.85} />
      <Leaf x={86} y={176} r={-35} s={0.75} />
      <Leaf x={76} y={150} r={-150} s={0.8} />
      <Leaf x={112} y={298} r={-60} s={0.6} />
      <Leaf x={48} y={198} r={-170} s={0.6} />
      <Rose cx={62} cy={52} s={0.92} rot={8} />
      <Rose cx={132} cy={236} s={0.56} rot={-14} />
      <Bud x={30} y={146} s={0.9} rot={-18} />
    </svg>
  );
}

export function BotanicalRight({ className }: { className?: string }) {
  return (
    <svg className={`gl-line ${className ?? ''}`} viewBox="0 0 190 300" aria-hidden>
      <path className="gl-stem" d="M186 4C156 34 148 80 118 114C94 142 62 150 44 196C36 218 34 240 38 262" />
      <path className="gl-stem" d="M122 108C100 96 90 78 90 54" />
      <Leaf x={168} y={22} r={110} s={0.8} />
      <Leaf x={152} y={54} r={30} s={0.8} />
      <Leaf x={142} y={86} r={120} s={0.75} />
      <Leaf x={112} y={124} r={40} s={0.8} />
      <Leaf x={88} y={150} r={130} s={0.75} />
      <Leaf x={62} y={178} r={30} s={0.7} />
      <Leaf x={48} y={210} r={150} s={0.65} />
      <Rose cx={92} cy={36} s={0.5} rot={20} />
      <Rose cx={44} cy={268} s={0.72} rot={-8} />
    </svg>
  );
}

/** Soft rose-and-leaf composition used when there is no hero photo. */
export function PortraitArt({ className }: { className?: string }) {
  return (
    <svg className={`gl-fill ${className ?? ''}`} viewBox="0 0 300 420" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <rect width="300" height="420" fill="#efc9c6" />
      <circle cx="150" cy="190" r="140" fill="#f6dcd8" />
      <path className="gl-stem" d="M150 440C140 360 170 300 140 230" />
      <Leaf x={146} y={380} r={-20} s={1.5} />
      <Leaf x={146} y={330} r={-160} s={1.4} />
      <Leaf x={150} y={280} r={-30} s={1.3} />
      <Leaf x={140} y={240} r={-150} s={1.2} />
      <Rose cx={150} cy={170} s={2.2} rot={6} tone="deep" />
      <Rose cx={66} cy={290} s={0.95} rot={-20} tone="blush" />
      <Rose cx={236} cy={300} s={0.8} rot={30} tone="blush" />
    </svg>
  );
}

/** Rosebud line drawing above section titles. */
export function RosebudFlourish({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 140 56" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" data-draw aria-hidden>
      <path d="M8 38C26 30 44 42 58 34" />
      <path d="M132 38C114 30 96 42 82 34" />
      <path d="M70 52V30" />
      <path d="M70 31C59 28 55 15 61 6C64 12 70 16 70 31ZM70 31C81 28 85 15 79 6C76 12 70 16 70 31Z" />
      <path d="M70 29C65 24 65 14 70 8C75 14 75 24 70 29Z" />
      <path d="M26 36C24 28 30 22 38 22C36 29 32 34 26 36ZM114 36C116 28 110 22 102 22C104 29 108 34 114 36Z" />
    </svg>
  );
}

/** A horizontal botanical sprig that draws itself between sections. */
export function SprigDivider({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 320 60" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" data-draw data-duration="2.6" aria-hidden>
      <path d="M160 40C120 26 84 46 8 30" />
      <path d="M160 40C200 26 236 46 312 30" />
      <path d="M62 34C56 22 62 12 72 10C74 20 70 30 62 34ZM104 40C96 30 100 18 110 14C114 24 112 34 104 40Z" />
      <path d="M258 34C264 22 258 12 248 10C246 20 250 30 258 34ZM216 40C224 30 220 18 210 14C206 24 208 34 216 40Z" />
      <path d="M36 32C30 40 24 42 16 40M284 32C290 40 296 42 304 40" />
      <path d="M160 40V54" />
      <path d="M160 41C148 38 144 24 150 14C154 22 160 26 160 41ZM160 41C172 38 176 24 170 14C166 22 160 26 160 41Z" />
      <path d="M160 38C155 32 155 22 160 15C165 22 165 32 160 38Z" />
    </svg>
  );
}
