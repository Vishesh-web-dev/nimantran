import type { CSSProperties } from 'react';

const r = (n: number) => Math.round(n * 10) / 10;

/* ───────── silhouette builders (all drawn here, 1200 × 220 viewBox, ground at y = 220) ───────── */

/** Onion dome on a drum, with a finial. */
function dome(cx: number, base: number, w: number, h: number): string {
  const hw = w / 2;
  const sh = base - h * 0.26;
  const top = base - h * 0.88;
  return (
    `M${r(cx - hw)} ${base}V${r(sh)}C${r(cx - hw * 1.28)} ${r(sh - h * 0.14)} ${r(cx - hw * 0.5)} ${r(top + h * 0.24)} ${r(cx)} ${r(top)}` +
    `C${r(cx + hw * 0.5)} ${r(top + h * 0.24)} ${r(cx + hw * 1.28)} ${r(sh - h * 0.14)} ${r(cx + hw)} ${r(sh)}V${base}Z` +
    `M${r(cx - 1.3)} ${r(top + 2)}V${r(base - h)}l1.3-3 1.3 3V${r(top + 2)}Z`
  );
}

/** Open pavilion: four slim pillars under a small dome. */
function chhatri(cx: number, base: number, w: number, h: number): string {
  const hw = w / 2;
  const pt = base - h * 0.58;
  let d = `M${r(cx - hw)} ${base}V${base - 4}H${r(cx + hw)}V${base}Z`;
  for (let i = 0; i < 4; i++) {
    const x = cx - hw + 2 + ((w - 7) * i) / 3;
    d += `M${r(x)} ${base - 4}h3V${r(pt)}h-3Z`;
  }
  d += `M${r(cx - hw * 1.18)} ${r(pt)}h${r(w * 1.18)}v-3.5h${r(-w * 1.18)}Z`;
  const y0 = pt - 3.5;
  const rh = h * 0.4;
  d += `M${r(cx - hw * 1.05)} ${r(y0)}C${r(cx - hw * 1.1)} ${r(y0 - rh * 0.8)} ${r(cx - hw * 0.4)} ${r(y0 - rh * 0.95)} ${r(cx)} ${r(y0 - rh)}C${r(cx + hw * 0.4)} ${r(y0 - rh * 0.95)} ${r(cx + hw * 1.1)} ${r(y0 - rh * 0.8)} ${r(cx + hw * 1.05)} ${r(y0)}Z`;
  d += `M${r(cx - 1)} ${r(y0 - rh + 1)}V${r(base - h)}h2V${r(y0 - rh + 1)}Z`;
  return d;
}

function minaret(cx: number, base: number, w: number, h: number): string {
  const hw = w / 2;
  const top = base - h;
  return (
    `M${r(cx - hw)} ${base}L${r(cx - hw * 0.7)} ${r(top + 14)}H${r(cx + hw * 0.7)}L${r(cx + hw)} ${base}Z` +
    `M${r(cx - hw * 1.1)} ${r(top + 14)}h${r(w * 1.1)}v-4h${r(-w * 1.1)}Z` +
    `M${r(cx - hw * 0.62)} ${r(top + 10)}C${r(cx - hw * 0.62)} ${r(top - 2)} ${r(cx - 1)} ${r(top - 2)} ${r(cx)} ${r(top - 8)}C${r(cx + 1)} ${r(top - 2)} ${r(cx + hw * 0.62)} ${r(top - 2)} ${r(cx + hw * 0.62)} ${r(top + 10)}Z`
  );
}

/** Wall or hall block with a crenellated top. */
function block(x: number, base: number, w: number, h: number, crenel = 0): string {
  const top = base - h;
  if (!crenel) return `M${r(x)} ${base}V${r(top)}H${r(x + w)}V${base}Z`;
  let d = `M${r(x)} ${base}V${r(top)}`;
  const n = Math.max(2, Math.floor(w / (crenel * 2)));
  const step = w / n;
  for (let i = 0; i < n; i++) {
    const a = x + i * step;
    d += `h${r(step * 0.5)}v-${crenel}h${r(step * 0.5)}v${crenel}`;
    void a;
  }
  return `${d}V${base}Z`;
}

/** Palm with a leaning trunk and drooping fronds. */
function palm(x: number, base: number, h: number, lean: number): string {
  const tx = x + lean;
  const ty = base - h;
  let d = `M${r(x - 2.4)} ${base}Q${r(x + lean * 0.35)} ${r(base - h * 0.5)} ${r(tx - 1.3)} ${r(ty)}L${r(tx + 1.3)} ${r(ty)}Q${r(x + lean * 0.35 + 3)} ${r(base - h * 0.5)} ${r(x + 2.4)} ${base}Z`;
  const L = h * 0.46;
  for (const a of [-165, -132, -102, -72, -42, -12, 168, 14]) {
    const rad = (a * Math.PI) / 180;
    const droop = Math.abs(Math.cos(rad)) * L * 0.5;
    const ex = tx + L * Math.cos(rad);
    const ey = ty + L * Math.sin(rad) + droop;
    const mx = tx + L * 0.55 * Math.cos(rad);
    const my = ty + L * 0.55 * Math.sin(rad) - L * 0.2;
    d += `M${r(tx)} ${r(ty)}Q${r(mx)} ${r(my - 4)} ${r(ex)} ${r(ey)}Q${r(mx + 2)} ${r(my + 7)} ${r(tx)} ${r(ty)}Z`;
  }
  return d;
}

/** Round-canopy tree. */
function tree(x: number, base: number, h: number): string {
  const c = h * 0.34;
  return (
    `M${r(x - 2)} ${base}L${r(x - 1.4)} ${r(base - h * 0.5)}H${r(x + 1.4)}L${r(x + 2)} ${base}Z` +
    `M${r(x - c)} ${r(base - h * 0.55)}a${r(c)} ${r(c)} 0 1 1 ${r(c * 2)} 0a${r(c * 0.8)} ${r(c * 0.8)} 0 0 1 ${r(-c * 0.35)} ${r(c * 0.55)}H${r(x - c * 0.5)}a${r(c * 0.8)} ${r(c * 0.8)} 0 0 1 ${r(-c * 0.5)} ${r(-c * 0.55)}Z`
  );
}

const G = 220;

/** Distant palace line: domes, chhatris, minarets, a few palms. */
export const SKY_FAR = [
  block(0, G, 1200, 30, 5),
  dome(90, G - 30, 54, 70),
  chhatri(180, G - 30, 34, 44),
  minaret(250, G - 30, 12, 92),
  dome(330, G - 30, 66, 84),
  block(380, G - 30, 120, 40, 5),
  chhatri(430, G - 70, 26, 34),
  dome(520, G - 30, 50, 62),
  chhatri(590, G - 30, 36, 50),
  dome(670, G - 30, 150, 128),
  dome(600, G - 30, 40, 52),
  dome(740, G - 30, 40, 52),
  chhatri(800, G - 30, 36, 50),
  minaret(850, G - 30, 12, 98),
  dome(920, G - 30, 62, 80),
  block(960, G - 30, 110, 36, 5),
  chhatri(1010, G - 66, 26, 34),
  dome(1100, G - 30, 52, 66),
  chhatri(1170, G - 30, 34, 46),
  palm(40, G - 30, 70, 8),
  palm(560, G - 30, 56, -6),
  palm(1060, G - 30, 74, -9),
].join('');

/** Nearer, darker line: bigger forms and palms. */
export const SKY_NEAR = [
  block(0, G, 1200, 18, 4),
  palm(70, G - 14, 128, 14),
  palm(116, G - 14, 96, -10),
  dome(230, G - 14, 74, 94),
  chhatri(330, G - 14, 42, 58),
  block(380, G - 14, 150, 28, 6),
  chhatri(450, G - 42, 30, 40),
  minaret(560, G - 14, 14, 112),
  dome(640, G - 14, 90, 108),
  minaret(720, G - 14, 14, 112),
  block(760, G - 14, 150, 28, 6),
  chhatri(860, G - 42, 30, 40),
  chhatri(960, G - 14, 42, 58),
  dome(1050, G - 14, 70, 90),
  palm(1130, G - 14, 124, -14),
  palm(1172, G - 14, 90, 10),
].join('');

/** Hero layers. */
function hillPath(base: number, amp: number, seed: number): string {
  let d = `M0 220V${r(base)}`;
  const n = 8;
  for (let i = 0; i < n; i++) {
    const x0 = (1200 / n) * i;
    const x1 = (1200 / n) * (i + 1);
    const y1 = base - amp * (0.5 + 0.5 * Math.sin(seed + (i + 1) * 1.9));
    d += `C${r(x0 + 80)} ${r(base - amp * (0.5 + 0.5 * Math.sin(seed + i * 1.9 + 0.8)))} ${r(x1 - 80)} ${r(y1)} ${r(x1)} ${r(y1)}`;
  }
  return `${d}V220Z`;
}
export const HILLS_FAR = hillPath(150, 70, 0.6);
export const HILLS_MID = hillPath(168, 46, 2.4);
export const HILLS_FRONT = hillPath(176, 36, 4.1);
export const TREES = [
  tree(40, 196, 60), tree(88, 200, 84), tree(150, 204, 52), tree(1040, 202, 56), tree(1100, 198, 88), tree(1160, 204, 64),
  tree(310, 206, 40), tree(900, 206, 44),
].join('');
export const HERO_PALACE = [
  block(240, G, 720, 26, 5),
  chhatri(300, G - 26, 38, 52),
  dome(390, G - 26, 62, 80),
  minaret(470, G - 26, 12, 96),
  chhatri(540, G - 26, 34, 46),
  dome(600, G - 26, 150, 132),
  chhatri(660, G - 26, 34, 46),
  minaret(730, G - 26, 12, 96),
  dome(810, G - 26, 62, 80),
  chhatri(900, G - 26, 38, 52),
  palm(200, G - 10, 96, -8),
  palm(1000, G - 10, 100, 9),
].join('');

export function Silhouette({ d, className, style, fill }: { d: string; className?: string; style?: CSSProperties; fill?: string }) {
  return (
    <svg className={className} style={style} viewBox="0 0 1200 220" preserveAspectRatio="xMidYMax slice" aria-hidden focusable="false">
      <path d={d} fill={fill ?? 'currentColor'} />
    </svg>
  );
}

/* ───────── lantern (kandil) ───────── */

export function Lantern({ className = '', style }: { className?: string; style?: CSSProperties }) {
  return (
    <span className={`cn-lantern ${className}`} style={style} aria-hidden>
      <span className="cn-lantern-glow" />
      <svg viewBox="0 0 60 96" focusable="false">
        <path d="M30 2v7" stroke="#8a5a2b" strokeWidth="1.6" strokeLinecap="round" fill="none" />
        <path d="M18 12h24l3 6H15z" fill="#c9843e" />
        <path d="M15 18h30c5 12 9 24 7 38-1 8-5 14-9 17H17c-4-3-8-9-9-17-2-14 2-26 7-38z" fill="#f4b95a" />
        <path d="M30 18c-9 12-13 26-12 55h24c1-29-3-43-12-55z" fill="#ffd98f" opacity="0.7" />
        <path d="M30 18v55M22 19c-5 12-7 32-5 54M38 19c5 12 7 32 5 54" stroke="#b9632a" strokeWidth="0.9" fill="none" opacity="0.55" />
        <path d="M17 73h26l-3 8H20z" fill="#c9843e" />
        <path className="cn-flame" d="M30 80c-4-4-4-9 0-14 4 5 4 10 0 14z" fill="#fff4c8" />
        <path d="M30 81v9M26 88l4 6 4-6" stroke="#8a5a2b" strokeWidth="1.2" fill="none" strokeLinecap="round" opacity="0.8" />
      </svg>
    </span>
  );
}

/* ───────── moon ───────── */

const CRATERS: Array<[number, number, number]> = [
  [62, 70, 15], [118, 54, 9], [140, 112, 19], [86, 138, 11], [54, 118, 7], [112, 156, 8], [150, 66, 6], [80, 98, 5],
];

export function Moon({ className = '' }: { className?: string }) {
  return (
    <div className={`cn-moon ${className}`} aria-hidden>
      <span className="cn-moon-halo" />
      <span className="cn-moon-disc">
        <svg viewBox="0 0 200 200" focusable="false">
          {CRATERS.map(([x, y, rad], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r={rad} fill="#bfae86" opacity="0.2" />
              <circle cx={x - rad * 0.14} cy={y - rad * 0.14} r={rad * 0.82} fill="#e9dcb8" opacity="0.35" />
            </g>
          ))}
        </svg>
      </span>
    </div>
  );
}

/* ───────── moon phase of a date ───────── */

const SYNODIC = 29.530588853;
const NEW_MOON_2000 = Date.UTC(2000, 0, 6, 18, 14);

/** 0 = new moon, 0.5 = full, evening of the given ISO date (IST). */
export function moonPhaseOf(iso: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!m) return null;
  const t = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 14, 30);
  const days = (t - NEW_MOON_2000) / 86_400_000;
  return (((days / SYNODIC) % 1) + 1) % 1;
}

export function moonPhaseName(p: number): string {
  const a = p * 8;
  const names = ['new moon', 'waxing crescent', 'first quarter moon', 'waxing gibbous', 'full moon', 'waning gibbous', 'last quarter moon', 'waning crescent'];
  return names[Math.round(a) % 8]!;
}

export function MoonPhase({ phase, className = '' }: { phase: number; className?: string }) {
  const R = 44;
  const c = 50;
  const cosv = Math.cos(2 * Math.PI * phase);
  const rx = Math.max(R * Math.abs(cosv), 0.01);
  const waxing = phase < 0.5;
  let lit: string;
  if (waxing) {
    lit = `M${c} ${c - R}A${R} ${R} 0 0 1 ${c} ${c + R}A${r(rx)} ${R} 0 0 ${cosv > 0 ? 0 : 1} ${c} ${c - R}Z`;
  } else {
    lit = `M${c} ${c - R}A${R} ${R} 0 0 0 ${c} ${c + R}A${r(rx)} ${R} 0 0 ${cosv > 0 ? 1 : 0} ${c} ${c - R}Z`;
  }
  return (
    <svg className={`cn-phase ${className}`} viewBox="0 0 100 100" aria-hidden focusable="false">
      <circle cx={c} cy={c} r={R} fill="#1b2a5c" stroke="currentColor" strokeWidth="1.2" opacity="0.95" />
      <path d={lit} fill="#f3ead3" />
      <circle cx={c} cy={c} r={R + 4.5} fill="none" stroke="currentColor" strokeWidth="0.7" opacity="0.5" />
    </svg>
  );
}

/* ───────── small marks ───────── */

export function Sparkle({ className = '', style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="-10 -10 20 20" aria-hidden focusable="false">
      <path d="M0-9C1 -3 3 -1 9 0 3 1 1 3 0 9-1 3-3 1-9 0-3-1-1-3 0-9Z" fill="currentColor" />
    </svg>
  );
}

/** Crescent-and-star line drawing, used above every section title. */
export function CrescentFlourish({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 160 44" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" data-draw aria-hidden>
      <path d="M4 22h52" />
      <path d="M104 22h52" />
      <path d="M44 22h8M108 22h8" opacity="0" />
      <path d="M86 6a16 16 0 1 0 6 28 12.5 12.5 0 1 1-6-28z" />
      <path d="m96 13 1.7 3.9 4.3.4-3.2 2.8 1 4.2-3.8-2.3-3.8 2.3 1-4.2-3.2-2.8 4.3-.4z" />
      <path d="M62 22l3-3 3 3-3 3zM118 22l3-3 3 3-3 3z" />
    </svg>
  );
}

/** Deterministic pseudo-random for star fields. */
export function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}
