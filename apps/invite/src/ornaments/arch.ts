/**
 * Arch outlines for doorways, jharokhas and mihrabs.
 *
 * A two-centred (pointed) arch whose curve starts `spring` px below the apex,
 * optionally scalloped into `lobes` cusps per side (the multi-foil arches of
 * Rajput and Mughal buildings). Returns a closed path around the opening of a
 * w×h box anchored at (x, y).
 */
export interface ArchOptions {
  x?: number;
  y?: number;
  /** Height of the curved part. w/2 = semicircle; larger = more pointed. */
  spring?: number;
  /** Cusps per side; 0 = smooth. */
  lobes?: number;
  /** Lobe bulge relative to its chord (0.5 = semicircle). */
  bulge?: number;
}

const f = (n: number) => Math.round(n * 100) / 100;

export function archPath(w: number, h: number, o: ArchOptions = {}): string {
  const x0 = o.x ?? 0;
  const y0 = o.y ?? 0;
  const spring = Math.max(o.spring ?? w * 0.6, w / 2);
  const lobes = o.lobes ?? 0;
  // Radius of each side's circle so both meet at the apex (w/2, 0).
  const r = (spring * spring + (w * w) / 4) / w;
  const phiApex = Math.acos((w / 2 - r) / r);
  const left = (t: number): [number, number] => {
    const phi = Math.PI + (phiApex - Math.PI) * t;
    return [x0 + r + r * Math.cos(phi), y0 + spring - r * Math.sin(phi)];
  };
  const right = (t: number): [number, number] => {
    const [lx, ly] = left(1 - t);
    return [x0 + w - (lx - x0), ly];
  };
  let d = `M${f(x0)} ${f(y0 + h)}L${f(x0)} ${f(y0 + spring)}`;
  if (!lobes) {
    d += `A${f(r)} ${f(r)} 0 0 1 ${f(x0 + w / 2)} ${f(y0)}A${f(r)} ${f(r)} 0 0 1 ${f(x0 + w)} ${f(y0 + spring)}`;
  } else {
    const pts: Array<[number, number]> = [];
    for (let i = 1; i <= lobes; i++) pts.push(left(i / lobes));
    for (let i = 1; i <= lobes; i++) pts.push(right(i / lobes));
    let prev: [number, number] = [x0, y0 + spring];
    for (const p of pts) {
      const chord = Math.hypot(p[0] - prev[0], p[1] - prev[1]);
      const rr = chord * (o.bulge ?? 0.62);
      d += `A${f(rr)} ${f(rr)} 0 0 1 ${f(p[0])} ${f(p[1])}`;
      prev = p;
    }
  }
  return `${d}L${f(x0 + w)} ${f(y0 + h)}Z`;
}

/** The same outline as a CSS mask (data URI), for clipping HTML (doors, photos). */
export function archMask(w: number, h: number, o: ArchOptions = {}): string {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}' preserveAspectRatio='none'><path d='${archPath(w, h, o)}' fill='black'/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

/** Subtle plaster / paper grain as a data-URI background (feTurbulence). */
export function grain(opacity = 0.18, freq = 0.9, tint = '0 0 0'): string {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 ${tint.split(' ')[0]} 0 0 0 0 ${tint.split(' ')[1]} 0 0 0 0 ${tint.split(' ')[2]} 0 0 0 ${opacity} 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
