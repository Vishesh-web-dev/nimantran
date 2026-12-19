// Hand-drawn art for Mangalam: kolam, kuthuvilakku, mango-leaf thoranam, jasmine strings,
// brass bells, banana fronds, gopuram. Everything is original SVG.
import type { CSSProperties } from 'react';

const f = (n: number) => Math.round(n * 100) / 100;

/** Small deterministic random so server/client and re-renders agree. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Gradients and the jasmine flower shared by every SVG on the page. */
export function MangalamDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden focusable="false">
      <defs>
        <linearGradient id="mg-brass" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#8a5c12" />
          <stop offset="0.28" stopColor="#e9c46a" />
          <stop offset="0.5" stopColor="#fbe7a3" />
          <stop offset="0.72" stopColor="#d4a43a" />
          <stop offset="1" stopColor="#7a4f0e" />
        </linearGradient>
        <linearGradient id="mg-brass-v" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#f6dc8e" />
          <stop offset="0.55" stopColor="#c99a2e" />
          <stop offset="1" stopColor="#8a5c12" />
        </linearGradient>
        <radialGradient id="mg-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff3c4" stopOpacity="0.95" />
          <stop offset="0.35" stopColor="#ffc857" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ff9a1f" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="mg-flame" x1="0" x2="0" y1="1" y2="0">
          <stop offset="0" stopColor="#ff8a1f" />
          <stop offset="0.55" stopColor="#ffc247" />
          <stop offset="1" stopColor="#fff6d2" />
        </linearGradient>
        <linearGradient id="mg-leaf-g" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#2a6334" />
          <stop offset="1" stopColor="#4a9455" />
        </linearGradient>
        <g id="mg-jas">
          {[0, 72, 144, 216, 288].map((r) => (
            <ellipse key={r} cx="0" cy="-4.6" rx="3.1" ry="5.2" transform={`rotate(${r})`} fill="#fffdf3" stroke="#cdb77a" strokeWidth="0.7" />
          ))}
          <circle r="1.7" fill="#e9b94a" />
        </g>
      </defs>
    </svg>
  );
}

/* ───────────── Kolam (pulli kolam) ───────────── */

export interface KolamPetal {
  d: string;
  dist: number;
  tone: number;
}

const S = 40; // dot spacing

function buildKolam() {
  const dots: Array<[number, number]> = [];
  for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) if (Math.abs(i) + Math.abs(j) <= 4) dots.push([i * S, j * S]);
  const petals: KolamPetal[] = [];
  for (let a = -3.5; a <= 3.5; a += 1) {
    for (let b = -3.5; b <= 3.5; b += 1) {
      if (Math.abs(a) + Math.abs(b) > 3) continue;
      const x = a * S;
      const y = b * S;
      const h = S / 2;
      // Four edge midpoints joined by arcs that bow toward the cell centre.
      const k = 0.18 * S;
      const d =
        `M${f(x)} ${f(y - h)}Q${f(x + k)} ${f(y - k)} ${f(x + h)} ${f(y)}` +
        `Q${f(x + k)} ${f(y + k)} ${f(x)} ${f(y + h)}` +
        `Q${f(x - k)} ${f(y + k)} ${f(x - h)} ${f(y)}` +
        `Q${f(x - k)} ${f(y - k)} ${f(x)} ${f(y - h)}Z`;
      const ring = Math.abs(a) + Math.abs(b);
      const tone = ring <= 1 ? 0 : ring <= 2 ? 1 : (Math.floor(a) + Math.floor(b)) % 2 === 0 ? 1 : 2;
      petals.push({ d, dist: Math.hypot(x, y), tone });
    }
  }
  petals.sort((p, q) => p.dist - q.dist);

  // Scalloped outer ring: arcs bulging outward between points on a circle.
  const N = 28;
  const R = 178;
  let ring = '';
  for (let i = 0; i <= N; i++) {
    const t = (i / N) * Math.PI * 2;
    const x = R * Math.cos(t);
    const y = R * Math.sin(t);
    ring += i === 0 ? `M${f(x)} ${f(y)}` : `A${f((2 * Math.PI * R) / N / 1.75)} ${f((2 * Math.PI * R) / N / 1.75)} 0 0 1 ${f(x)} ${f(y)}`;
  }
  // Inner diamond string + cross loops that tie the petals together.
  const frame = `M0 ${-4 * S}L${4 * S} 0L0 ${4 * S}L${-4 * S} 0Z`;
  const lines: string[] = [ring, frame];
  // Loops around every dot on the diamond's rim.
  for (const [x, y] of dots) {
    if (Math.abs(x / S) + Math.abs(y / S) === 4) lines.push(`M${x + 9} ${y}A9 9 0 1 1 ${x - 9} ${y}A9 9 0 1 1 ${x + 9} ${y}Z`);
  }
  const ringDots: Array<[number, number]> = [];
  for (let i = 0; i < N; i++) {
    const t = ((i + 0.5) / N) * Math.PI * 2;
    ringDots.push([f((R + 14) * Math.cos(t)), f((R + 14) * Math.sin(t))]);
  }
  return { dots, petals, lines, ringDots };
}

const KOLAM = buildKolam();
export const KOLAM_PALETTE = ['#d6a93a', '#9c1f50', '#3f8a4c'];

/** The kolam, drawn in a ±200 box centred on (0,0). Place it inside an <svg>. */
export function Kolam() {
  return (
    <g className="mg-kolam">
      <g className="mg-kolam-petals">
        {KOLAM.petals.map((p, i) => (
          <path key={i} className="mg-petal" d={p.d} fill={KOLAM_PALETTE[p.tone]} />
        ))}
      </g>
      <g className="mg-kolam-lines" fill="none" stroke="#6a1236" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        {KOLAM.lines.map((d, i) => (
          <path key={`l${i}`} className="mg-kl" d={d} />
        ))}
        {KOLAM.petals.map((p, i) => (
          <path key={`p${i}`} className="mg-kl mg-kl-petal" d={p.d} />
        ))}
      </g>
      <g className="mg-kolam-dots" fill="#6a1236">
        {KOLAM.dots.map(([x, y], i) => (
          <circle key={i} className="mg-dot" cx={x} cy={y} r="3.1" />
        ))}
        {KOLAM.ringDots.map(([x, y], i) => (
          <circle key={`r${i}`} className="mg-dot" cx={x} cy={y} r="2.4" />
        ))}
      </g>
    </g>
  );
}

/* ───────────── Kuthuvilakku ───────────── */

export const WICKS: Array<{ x: number; y: number }> = [
  { x: 112, y: 214 },
  { x: 156, y: 186 },
  { x: 200, y: 168 },
  { x: 244, y: 186 },
  { x: 288, y: 214 },
];

/** A tall brass standing lamp with five wicks, drawn in a 400-wide box with its foot at y=404. */
export function Kuthuvilakku() {
  const stroke = { stroke: '#6b440a', strokeWidth: 1.2, strokeLinejoin: 'round' as const };
  return (
    <g className="mg-lamp">
      <ellipse cx="200" cy="408" rx="78" ry="11" fill="rgba(60,20,10,.2)" />
      <circle className="mg-ambient" cx="200" cy="190" r="170" fill="url(#mg-glow)" opacity="0" />
      {/* arch behind the flames */}
      <g fill="none" strokeLinecap="round">
        <path d="M92 240C92 150 140 98 200 94C260 98 308 150 308 240" stroke="url(#mg-brass-v)" strokeWidth="6" />
        <path d="M104 236C104 158 146 112 200 108C254 112 296 158 296 236" stroke="#8a5c12" strokeWidth="1.6" strokeDasharray="0.1 7" />
        <path d="M200 94V84" stroke="url(#mg-brass-v)" strokeWidth="4" />
        <circle cx="200" cy="78" r="6" fill="url(#mg-brass-v)" stroke="#6b440a" strokeWidth="1" />
        <path d="M194 74q6-14 12 0" stroke="#c99a2e" strokeWidth="2.2" />
      </g>
      {/* stems to each cup */}
      <g fill="none" stroke="url(#mg-brass-v)" strokeWidth="4.2" strokeLinecap="round">
        {WICKS.map((w, i) => (
          <path key={i} d={`M200 262C${f(200 + (w.x - 200) * 0.35)} 256 ${w.x} 252 ${w.x} ${w.y + 14}`} />
        ))}
      </g>
      {/* neck, flared dish, stem, foot */}
      <path d="M156 266C170 250 230 250 244 266C230 274 170 274 156 266Z" fill="url(#mg-brass)" {...stroke} />
      <path d="M193 270h14v34h-14z" fill="url(#mg-brass)" {...stroke} />
      <ellipse cx="200" cy="282" rx="13" ry="5" fill="url(#mg-brass)" {...stroke} />
      <path d="M150 304C162 326 238 326 250 304Z" fill="url(#mg-brass)" {...stroke} />
      <ellipse cx="200" cy="304" rx="50" ry="6.5" fill="#e9c46a" {...stroke} />
      <path d="M192 322h16v36h-16z" fill="url(#mg-brass)" {...stroke} />
      <ellipse cx="200" cy="336" rx="19" ry="7" fill="url(#mg-brass)" {...stroke} />
      <ellipse cx="200" cy="352" rx="14" ry="5" fill="url(#mg-brass)" {...stroke} />
      <path d="M138 404C138 392 162 386 178 374L222 374C238 386 262 392 262 404Z" fill="url(#mg-brass)" {...stroke} />
      <ellipse cx="200" cy="404" rx="62" ry="8" fill="url(#mg-brass-v)" {...stroke} />
      <ellipse cx="200" cy="374" rx="23" ry="5" fill="#e9c46a" {...stroke} />
      {/* cups */}
      {WICKS.map((w, i) => (
        <g key={i} transform={`translate(${w.x} ${w.y})`}>
          <path d="M-13 0Q-13 13 -6 15H6Q13 13 13 0Z" fill="url(#mg-brass)" {...stroke} />
          <ellipse cx="0" cy="0" rx="13" ry="3.4" fill="#f3d68a" {...stroke} />
          <path d="M0 -1V-7" stroke="#3a2208" strokeWidth="2" strokeLinecap="round" />
        </g>
      ))}
      {/* glows and flames (hidden until lit) */}
      {WICKS.map((w, i) => (
        <g key={`f${i}`} className="mg-wick" transform={`translate(${w.x} ${w.y - 6})`}>
          <circle className="mg-wick-glow" cx="0" cy="-16" r="44" fill="url(#mg-glow)" />
          <g className="mg-flame">
            <path d="M0 0C-8.5-9-7.5-22 0-36 7.5-22 8.5-9 0 0Z" fill="url(#mg-flame)" />
            <path d="M0-1C-3.4-6-3-13 0-20 3-13 3.4-6 0-1Z" fill="#fffbe6" opacity="0.9" />
          </g>
        </g>
      ))}
    </g>
  );
}

/** A tiny lamp for flourishes and the countdown. */
export function TinyFlame({ className }: { className?: string }) {
  return (
    <svg viewBox="-12 -34 24 40" className={className} aria-hidden>
      <path className="mg-tf" d="M0 0C-8-8-7-21 0-33 7-21 8-8 0 0Z" fill="url(#mg-flame)" />
      <path d="M0-1C-3-6-2.6-12 0-18 2.6-12 3-6 0-1Z" fill="#fffbe6" opacity=".9" />
    </svg>
  );
}

/* ───────────── Thoranam (mango leaves) ───────────── */

export function Thoranam({ className, width = 900, scallop = 150 }: { className?: string; width?: number; scallop?: number }) {
  const rand = rng(11);
  const leaves: Array<{ x: number; y: number; len: number; rot: number; tone: number; i: number }> = [];
  let i = 0;
  for (let x = 14; x < width; x += 27) {
    const t = (x % scallop) / scallop;
    const y = 5 + Math.sin(t * Math.PI) * 15;
    const mid = Math.sin(t * Math.PI);
    leaves.push({ x, y, len: 40 + mid * 14 + rand() * 4, rot: (rand() - 0.5) * 7, tone: i % 3, i });
    i++;
  }
  // The thread sags between pegs.
  let thread = `M0 5`;
  for (let s = 0; s * scallop < width; s++) {
    const a = s * scallop;
    thread += `Q${a + scallop / 2} ${5 + 30} ${Math.min(a + scallop, width)} 5`;
  }
  const tones = ['#2a6334', '#3a7d46', '#23542c'];
  return (
    <svg className={className} viewBox={`0 0 ${width} 92`} aria-hidden>
      <path d={thread} fill="none" stroke="#8a5c12" strokeWidth="2.4" />
      {Array.from({ length: Math.floor(width / scallop) + 1 }, (_, s) => (
        <g key={s} transform={`translate(${s * scallop} 5)`}>
          <circle r="5.5" fill="url(#mg-brass-v)" stroke="#6b440a" strokeWidth="1" />
        </g>
      ))}
      {leaves.map((l) => (
        <g key={l.i} className="mg-mango" transform={`translate(${f(l.x)} ${f(l.y)}) rotate(${f(l.rot)})`} style={{ '--i': l.i } as CSSProperties}>
          <path d={`M0 0C-10 9-11.5 ${f(l.len * 0.55)} 0 ${f(l.len)}C11.5 ${f(l.len * 0.55)} 10 9 0 0Z`} fill={tones[l.tone]} stroke="#173d1e" strokeWidth="0.8" />
          <path d={`M0 3V${f(l.len - 5)}`} stroke="#a9d49a" strokeWidth="1" opacity=".75" />
          <path d={`M0 12l-5-3M0 20l-6-3M0 28l-5-3M0 12l5-3M0 20l6-3M0 28l5-3`} stroke="#a9d49a" strokeWidth=".7" opacity=".5" />
        </g>
      ))}
    </svg>
  );
}

/* ───────────── Jasmine string ───────────── */

export function JasmineString({ count = 16, className, style }: { count?: number; className?: string; style?: CSSProperties }) {
  const h = count * 13 + 34;
  return (
    <svg className={className} style={style} viewBox={`0 0 28 ${h}`} aria-hidden>
      <path d={`M14 0V${h - 22}`} stroke="#5a7a3a" strokeWidth="1.4" />
      {Array.from({ length: count }, (_, i) => (
        <use key={i} href="#mg-jas" transform={`translate(${14 + (i % 2 ? 1.2 : -1.2)} ${9 + i * 13})`} />
      ))}
      {Array.from({ length: Math.floor(count / 3) }, (_, i) => (
        <path key={`l${i}`} d={`M14 ${15 + i * 39}q${i % 2 ? 9 : -9} -4 ${i % 2 ? 10 : -10} -10q${i % 2 ? '-8 2 -10 10' : '8 2 10 10'}`} fill="#4a8a4f" opacity=".9" />
      ))}
      <g transform={`translate(14 ${h - 18})`}>
        <path d="M0 0v6" stroke="#8a5c12" strokeWidth="1.4" />
        <circle cy="9" r="3.2" fill="url(#mg-brass-v)" />
        <path d="M-5 14q5 8 10 0z" fill="#c99a2e" />
        <path d="M0 14v5" stroke="#8a5c12" strokeWidth="1.2" />
      </g>
    </svg>
  );
}

/* ───────────── Brass bell ───────────── */

export function BrassBell({ className, chain = 40 }: { className?: string; chain?: number }) {
  return (
    <svg className={className} viewBox={`-26 0 52 ${chain + 78}`} aria-hidden>
      <path d={`M0 0V${chain}`} stroke="#c99a2e" strokeWidth="2" strokeDasharray="5 2.5" />
      <g transform={`translate(0 ${chain})`}>
        <circle r="5.5" cy="5" fill="none" stroke="url(#mg-brass-v)" strokeWidth="2.4" />
        <path d="M-7 12h14v4h-14z" fill="url(#mg-brass-v)" />
        <path d="M-9 16C-10 32-18 40-22 52h44C18 40 10 32 9 16Z" fill="url(#mg-brass)" stroke="#6b440a" strokeWidth="1.1" />
        <path d="M-12 30h24M-15 40h30" stroke="#8a5c12" strokeWidth="1" opacity=".7" />
        <path d="M-23 52h46v5h-46z" fill="url(#mg-brass-v)" stroke="#6b440a" strokeWidth="1" />
        <circle cy="62" r="4.4" fill="url(#mg-brass-v)" stroke="#6b440a" strokeWidth="1" />
      </g>
    </svg>
  );
}

/* ───────────── Banana frond ───────────── */

function frondPaths(seed: number) {
  const rand = rng(seed);
  // Midrib: a quadratic that rises and bends outward (+x).
  const P0 = { x: 0, y: 0 };
  const P1 = { x: 6, y: -130 };
  const P2 = { x: 92, y: -250 };
  const at = (t: number) => ({
    x: (1 - t) * (1 - t) * P0.x + 2 * (1 - t) * t * P1.x + t * t * P2.x,
    y: (1 - t) * (1 - t) * P0.y + 2 * (1 - t) * t * P1.y + t * t * P2.y,
  });
  const tan = (t: number) => {
    const x = 2 * (1 - t) * (P1.x - P0.x) + 2 * t * (P2.x - P1.x);
    const y = 2 * (1 - t) * (P1.y - P0.y) + 2 * t * (P2.y - P1.y);
    const l = Math.hypot(x, y);
    return { x: x / l, y: y / l };
  };
  const strips: Array<{ d: string; tone: number }> = [];
  const N = 22;
  for (const side of [-1, 1]) {
    for (let k = 0; k < N; k++) {
      const t0 = 0.12 + (k / N) * 0.88;
      const t1 = 0.12 + ((k + 0.86) / N) * 0.88;
      const w = (t: number) => 38 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 0.98 + 0.03)), 0.6) * (0.9 + rand() * 0.2);
      const edge = (t: number) => {
        const p = at(t);
        const tg = tan(t);
        const nx = -tg.y * side;
        const ny = tg.x * side;
        return { x: p.x + nx * w(t) + tg.x * 14, y: p.y + ny * w(t) + tg.y * 14 + 5 };
      };
      const a = at(t0);
      const b = at(t1);
      const e0 = edge(t0);
      const e1 = edge(t1);
      strips.push({ d: `M${f(a.x)} ${f(a.y)}L${f(e0.x)} ${f(e0.y)}L${f(e1.x)} ${f(e1.y)}L${f(b.x)} ${f(b.y)}Z`, tone: (k + (side > 0 ? 1 : 0)) % 3 });
    }
  }
  const rib = `M${P0.x} ${P0.y}Q${P1.x} ${P1.y} ${P2.x} ${P2.y}`;
  return { strips, rib };
}

const FROND = frondPaths(7);
const FROND_TONES = ['#2f6b3a', '#3d8149', '#27572f'];

export function BananaFrond({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="-60 -270 220 290" aria-hidden>
      <g>
        {FROND.strips.map((s, i) => (
          <path key={i} d={s.d} fill={FROND_TONES[s.tone]} stroke="#173d1e" strokeWidth="0.5" />
        ))}
        <path d={FROND.rib} fill="none" stroke="#c7e0a3" strokeWidth="2.6" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/* ───────────── Gopuram silhouette ───────────── */

export function Gopuram({ className }: { className?: string }) {
  const tiers = 6;
  let d = '';
  const W0 = 300;
  const cx = 200;
  let y = 400;
  // Plinth
  d += `M${cx - 190} 400h380v-18h-380z`;
  y = 382;
  for (let k = 0; k < tiers; k++) {
    const w = W0 - k * 38;
    const h = 36 - k * 2;
    const x0 = cx - w / 2;
    // body with arched windows cut out (even-odd)
    d += `M${f(x0)} ${y}h${w}v${-h}h${-w}z`;
    const n = Math.max(2, Math.floor(w / 46));
    for (let i = 0; i < n; i++) {
      const wx = x0 + (w / n) * (i + 0.5);
      d += `M${f(wx - 7)} ${y - 4}v${-h + 16}q7 -10 14 0v${h - 16}z`;
    }
    // cornice slab that overhangs
    d += `M${f(x0 - 8)} ${y - h}h${w + 16}v-7h${-(w + 16)}z`;
    y -= h + 7;
    // kalasam row on the cornice
    for (let i = 0; i <= n; i++) {
      const kx = x0 - 4 + ((w + 8) / n) * i;
      d += `M${f(kx - 4)} ${y}q4 -12 8 0z`;
    }
  }
  // barrel-vault crown with finials
  const cw = W0 - tiers * 38 + 20;
  d += `M${f(cx - cw / 2)} ${y}q${cw / 2} -${cw * 0.9} ${cw} 0z`;
  for (const dx of [-cw / 2 + 6, 0, cw / 2 - 6]) d += `M${f(cx + dx - 3)} ${f(y - 26)}h6v-16h-6z`;
  d += `M${cx - 8} ${y - 60}q8 -18 16 0z`;
  return (
    <svg className={className} viewBox={`0 ${y - 86} 400 ${400 - y + 90}`} aria-hidden preserveAspectRatio="xMidYMax meet">
      <path d={d} fill="currentColor" fillRule="evenodd" />
    </svg>
  );
}

/* ───────────── Flourish lamp (agal vilakku) ───────────── */

export function LampFlourish({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 54" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" data-draw aria-hidden>
      <path d="M44 44c-2-9 6-13 16-13s18 4 16 13c-4 3-28 3-32 0z" />
      <path d="M44 37c-8-1-12-5-14-10 7-1 12 1 14 5" />
      <path d="M60 31c-5-5-5-12 0-19 5 7 5 14 0 19z" />
      <path d="M52 48h16" />
      <path d="M6 27h24M90 27h24" />
      <path d="M12 27l4-4 4 4-4 4zM100 27l4-4 4 4-4 4z" />
    </svg>
  );
}
