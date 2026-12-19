import { archPath } from '../../ornaments/arch';

/* Haveli artwork: marigolds, toran, bells, diyas, carved doors, sandstone arch.
   Shared pieces are <symbol>s in HaveliDefs (rendered once by the hero). */

function marigold(id: string, outer: string, mid: string, core: string) {
  const ring = (n: number, dist: number, r: number, fill: string, rot = 0) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2 + rot;
      return <circle key={`${fill}${i}`} cx={Math.cos(a) * dist} cy={Math.sin(a) * dist} r={r} fill={fill} />;
    });
  return (
    <symbol id={id} viewBox="-12 -12 24 24" overflow="visible">
      {ring(11, 7.2, 4.4, outer)}
      {ring(9, 4.6, 3.6, mid, 0.3)}
      {ring(6, 2.2, 2.6, outer, 0.1)}
      <circle r="2" fill={core} />
    </symbol>
  );
}

export function HaveliDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
      <defs>
        {marigold('hv-mg-o', '#ee8506', '#f9a21b', '#b54f00')}
        {marigold('hv-mg-y', '#f4b400', '#ffd23f', '#c58a00')}
        {marigold('hv-mg-r', '#c8236a', '#e2558f', '#7d0f3d')}
        <symbol id="hv-leaf" viewBox="-6 0 12 26" overflow="visible">
          <path d="M0 0C6 6 6.5 16 0 26-6.5 16-6 6 0 0z" fill="#3e7f3a" />
          <path d="M0 2v22" stroke="#2a5f28" strokeWidth=".9" />
        </symbol>
        <symbol id="hv-bulb" viewBox="-6 -6 12 12" overflow="visible">
          <circle r="5.5" fill="url(#hv-glow)" />
          <circle r="2" fill="#fff6cf" />
        </symbol>
        <radialGradient id="hv-glow">
          <stop offset="0" stopColor="#ffe9a3" stopOpacity=".95" />
          <stop offset="1" stopColor="#ffb83d" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hv-brass" x1="0" x2="1">
          <stop offset="0" stopColor="#8a5a14" />
          <stop offset=".45" stopColor="#f3cf73" />
          <stop offset=".6" stopColor="#d8a23e" />
          <stop offset="1" stopColor="#7a4d10" />
        </linearGradient>
        <linearGradient id="hv-stone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e6b877" />
          <stop offset="1" stopColor="#c98f4a" />
        </linearGradient>
        <linearGradient id="hv-wood" x1="0" x2="1">
          <stop offset="0" stopColor="#13424f" />
          <stop offset=".5" stopColor="#1c5c6c" />
          <stop offset="1" stopColor="#133f4c" />
        </linearGradient>
        <radialGradient id="hv-flame" cx=".5" cy=".75" r=".6">
          <stop offset="0" stopColor="#fffbe6" />
          <stop offset=".35" stopColor="#ffd34d" />
          <stop offset=".8" stopColor="#ff8a1c" />
          <stop offset="1" stopColor="#ff6a00" stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  );
}

/** A vertical string of marigolds (a "ladi") ending in a rose and a bell-tassel. */
export function MarigoldString({ count = 9, className }: { count?: number; className?: string }) {
  const step = 21;
  const h = count * step + 34;
  return (
    <svg className={className} viewBox={`-14 0 28 ${h}`} width="28" height={h} aria-hidden>
      <path d={`M0 0V${count * step + 6}`} stroke="#7a3d0a" strokeWidth="1" />
      {Array.from({ length: count }, (_, i) => (
        <use key={i} href={i % 3 === 2 ? '#hv-mg-y' : '#hv-mg-o'} x={-11} y={10 + i * step - 11} width="22" height="22" transform={`rotate(${(i * 37) % 360} 0 ${10 + i * step})`} />
      ))}
      <use href="#hv-mg-r" x={-9} y={count * step + 2} width="18" height="18" />
      <path d={`M-4 ${count * step + 20}h8l-1 12h-6z`} fill="#f2c14e" />
    </svg>
  );
}

/** Toran: a drooping garland of marigolds with mango leaves, across the top of a door. */
export function Toran({ className, width = 400, flowers = 15 }: { className?: string; width?: number; flowers?: number }) {
  const sag = 34;
  const at = (t: number): [number, number] => [width * t, 8 + 2 * (1 - t) * t * sag * 2];
  return (
    <svg className={className} viewBox={`0 0 ${width} 92`} preserveAspectRatio="xMidYMin meet" aria-hidden>
      <path d={`M0 8Q${width / 2} ${8 + sag * 2} ${width} 8`} fill="none" stroke="#7a3d0a" strokeWidth="1.2" />
      {Array.from({ length: flowers - 1 }, (_, i) => {
        const [x, y] = at((i + 0.5) / (flowers - 1));
        const rot = (0.5 - (i + 0.5) / (flowers - 1)) * 30;
        return <use key={`l${i}`} href="#hv-leaf" x={x - 6} y={y + 2} width="12" height="26" transform={`rotate(${rot} ${x} ${y})`} />;
      })}
      {Array.from({ length: flowers }, (_, i) => {
        const [x, y] = at(i / (flowers - 1));
        return <use key={i} href={i % 2 ? '#hv-mg-y' : '#hv-mg-o'} x={x - 10} y={y - 10} width="20" height="20" />;
      })}
    </svg>
  );
}

export function Bell({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 120" aria-hidden>
      {Array.from({ length: 7 }, (_, i) => (
        <ellipse key={i} cx="20" cy={4 + i * 9} rx={i % 2 ? 2.2 : 3.4} ry="4.6" fill="none" stroke="url(#hv-brass)" strokeWidth="1.8" />
      ))}
      <path d="M20 66c-8 0-11 6-11 16v14c0 4-4 6-6 9h34c-2-3-6-5-6-9V82c0-10-3-16-11-16z" fill="url(#hv-brass)" />
      <path d="M4 104h32" stroke="#6b430d" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M13 80c1-5 3-8 7-8" stroke="#fff3c2" strokeOpacity=".55" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      <circle cx="20" cy="111" r="4.5" fill="url(#hv-brass)" />
    </svg>
  );
}

export function Diya({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden>
      <circle cx="32" cy="22" r="20" fill="url(#hv-glow)" className="hv-diya-glow" />
      <path className="hv-diya-flame" d="M32 6c5 8 7 12 7 17a7 7 0 0 1-14 0c0-5 2-9 7-17z" fill="url(#hv-flame)" />
      <path d="M6 38c4 12 14 17 26 17s22-5 26-17c-8 3-17 4-26 4S14 41 6 38z" fill="#b8501f" />
      <path d="M6 38c8 3 17 4 26 4s18-1 26-4c-6-3-15-4-26-4S12 35 6 38z" fill="#d9772f" />
      <path d="M14 46q4 3 8 0t8 0 8 0 8 0 8 0" fill="none" stroke="#f6c56a" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/** One leaf of the carved teal doors. The right leaf is the same, mirrored in CSS. */
export function DoorLeaf({ className }: { className?: string }) {
  const studs: Array<[number, number]> = [];
  for (let y = 30; y <= 480; y += 22) studs.push([20, y]);
  for (let x = 42; x <= 130; x += 22) {
    studs.push([x, 205]);
    studs.push([x, 340]);
    studs.push([x, 478]);
  }
  return (
    <svg className={className} viewBox="0 0 150 500" preserveAspectRatio="none" aria-hidden>
      <rect width="150" height="500" fill="url(#hv-wood)" />
      <rect x="6" y="6" width="138" height="488" fill="none" stroke="#0c2c36" strokeWidth="3" />
      <rect x="9" y="9" width="132" height="482" fill="none" stroke="#2b7487" strokeOpacity=".5" />
      <path d={archPath(96, 120, { x: 32, y: 70, spring: 60, lobes: 3 })} fill="#0f3540" stroke="#2b7487" strokeOpacity=".6" />
      <path d={archPath(80, 106, { x: 40, y: 80, spring: 52, lobes: 3 })} fill="none" stroke="#d8a23e" strokeOpacity=".7" />
      <circle cx="80" cy="150" r="9" fill="none" stroke="#d8a23e" strokeOpacity=".8" />
      {[218, 352].map((y) => (
        <g key={y}>
          <rect x="30" y={y} width="100" height="112" rx="3" fill="#123d49" stroke="#0b2a33" strokeWidth="2" />
          <rect x="38" y={y + 8} width="84" height="96" rx="2" fill="none" stroke="#2b7487" strokeOpacity=".55" />
          <path d={`M80 ${y + 22}l22 34-22 34-22-34z`} fill="none" stroke="#d8a23e" strokeOpacity=".75" strokeWidth="1.6" />
          <circle cx="80" cy={y + 56} r="5" fill="url(#hv-brass)" />
        </g>
      ))}
      <rect x="136" y="0" width="14" height="500" fill="#0e3340" />
      {studs.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="3.6" fill="url(#hv-brass)" />
          <circle cx={x - 1} cy={y - 1} r="1.1" fill="#fff4c9" opacity=".8" />
        </g>
      ))}
      <circle cx="122" cy="300" r="6" fill="url(#hv-brass)" />
      <circle cx="122" cy="318" r="12" fill="none" stroke="url(#hv-brass)" strokeWidth="3.4" />
    </svg>
  );
}

/** The sandstone doorway: cusped arch opening, carved border, rosettes and a kalash finial. */
export const ARCH = { w: 360, h: 600, top: -40, open: { x: 30, y: 60, w: 300, h: 500, spring: 200, lobes: 4 } } as const;

export function ArchFrame({ className }: { className?: string }) {
  const o = ARCH.open;
  const opening = archPath(o.w, o.h, { x: o.x, y: o.y, spring: o.spring, lobes: o.lobes });
  const carved = archPath(o.w + 24, o.h + 12, { x: o.x - 12, y: o.y - 12, spring: o.spring + 8, lobes: o.lobes });
  const rosette = (cx: number, cy: number) => (
    <g transform={`translate(${cx} ${cy})`}>
      {Array.from({ length: 8 }, (_, i) => (
        <ellipse key={i} rx="4" ry="11" transform={`rotate(${i * 22.5}) translate(0 -9)`} fill="#b97a35" opacity=".55" />
      ))}
      <circle r="6" fill="#a8672a" />
      <circle r="2.6" fill="#f3d199" />
    </g>
  );
  return (
    <svg className={className} viewBox={`0 ${ARCH.top} ${ARCH.w} ${ARCH.h}`} aria-hidden>
      <path d={`M0 0H360V560H0Z${opening}`} fill="url(#hv-stone)" fillRule="evenodd" />
      <path d={carved} fill="none" stroke="#9c5f24" strokeWidth="2" />
      <path d={archPath(o.w + 8, o.h + 4, { x: o.x - 4, y: o.y - 4, spring: o.spring + 3, lobes: o.lobes })} fill="none" stroke="#f6d9a6" strokeOpacity=".6" strokeWidth="1.2" />
      <rect x="6" y="6" width="348" height="554" fill="none" stroke="#9c5f24" strokeWidth="1.6" />
      <rect x="12" y="12" width="336" height="542" fill="none" stroke="#f6d9a6" strokeOpacity=".45" />
      {rosette(52, 52)}
      {rosette(308, 52)}
      <path d="M-8 0h376v-14H-8z" fill="#c78a45" />
      <path d="M-8 -14h376" stroke="#9c5f24" strokeWidth="1.5" />
      {Array.from({ length: 23 }, (_, i) => (
        <rect key={i} x={-4 + i * 16.4} y="-10" width="8" height="8" fill="#a8672a" opacity=".6" />
      ))}
      <g transform="translate(180 -14)">
        <path d="M-16 0c0-12 7-18 16-18s16 6 16 18z" fill="url(#hv-brass)" />
        <path d="M-6 -18c0-6 3-9 6-9s6 3 6 9" fill="url(#hv-brass)" />
        <path d="M0 -27c3-4 3-7 0-12-3 5-3 8 0 12z" fill="#3e7f3a" />
      </g>
      <path d="M-14 560h388v12H-14z" fill="#a86a2c" />
      <path d="M-24 572h408v10H-24z" fill="#8c5521" />
    </svg>
  );
}

/** Small drawn flourish above section titles: a lotus between two curling vines. */
export function LotusFlourish({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 160 40" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" aria-hidden data-draw data-duration="1.8">
      <path d="M80 30c-6-6-7-14 0-22 7 8 6 16 0 22z" />
      <path d="M80 30c-9-1-15-7-16-15 8 0 13 5 16 15zM80 30c9-1 15-7 16-15-8 0-13 5-16 15z" />
      <path d="M62 30h36" />
      <path d="M58 28c-10 0-14-8-24-8-8 0-12 6-8 10 3 3 8 0 6-3M102 28c10 0 14-8 24-8 8 0 12 6 8 10-3 3-8 0-6-3" />
      <path d="M22 22c-6-1-10 1-14 4M138 22c6-1 10 1 14 4" />
    </svg>
  );
}
