// Repeating SVG patterns (data URIs) for zari borders and the jasmine garland.
const uri = (svg: string) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

/** Kanjeevaram zari border, drawn vertically on a 48×64 tile: temple-tower diamonds, teeth and rudraksha dots. */
const ZARI = `
<rect width='48' height='64' fill='#c99a2e'/>
<rect width='4' height='64' fill='#8a5c12'/><rect x='44' width='4' height='64' fill='#8a5c12'/>
<rect x='4' width='2' height='64' fill='#f6e2a1'/><rect x='42' width='2' height='64' fill='#f6e2a1'/>
<rect x='8' width='1.4' height='64' fill='#5b0f2e'/><rect x='38.6' width='1.4' height='64' fill='#5b0f2e'/>
<path d='M24 6 39 32 24 58 9 32Z' fill='#5b0f2e'/>
<path d='M24 12 33 32 24 52 15 32Z' fill='#f6e2a1'/>
<path d='M24 21 28 32 24 43 20 32Z' fill='#9c1f50'/>
<circle cx='24' cy='32' r='1.7' fill='#f6e2a1'/>
<path d='M14 0 24 9 34 0Z' fill='#5b0f2e'/><path d='M14 64 24 55 34 64Z' fill='#5b0f2e'/>
<path d='M18 0 24 5.5 30 0Z' fill='#f6e2a1'/><path d='M18 64 24 58.5 30 64Z' fill='#f6e2a1'/>
<g fill='#f6e2a1'><circle cx='6.5' cy='16' r='1.5'/><circle cx='41.5' cy='16' r='1.5'/><circle cx='6.5' cy='48' r='1.5'/><circle cx='41.5' cy='48' r='1.5'/></g>
<g fill='#5b0f2e'><circle cx='6.5' cy='32' r='1.7'/><circle cx='41.5' cy='32' r='1.7'/></g>`;

export const ZARI_V = uri(`<svg xmlns='http://www.w3.org/2000/svg' width='48' height='64' viewBox='0 0 48 64'>${ZARI}</svg>`);
export const ZARI_H = uri(`<svg xmlns='http://www.w3.org/2000/svg' width='64' height='48' viewBox='0 0 64 48'><g transform='matrix(0 1 1 0 0 0)'>${ZARI}</g></svg>`);

/** Jasmine garland swag, 120×64, repeats seamlessly. */
function garland() {
  const flower = (x: number, y: number, s = 1) =>
    `<g transform='translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})'>` +
    [0, 72, 144, 216, 288].map((r) => `<ellipse cy='-3.6' rx='2.5' ry='4.2' transform='rotate(${r})' fill='#fffdf3' stroke='#bfa563' stroke-width='.7'/>`).join('') +
    `<circle r='1.4' fill='#e0a93a'/></g>`;
  const pt = (t: number) => ({ x: 120 * t, y: (1 - t) ** 2 * 8 + 2 * (1 - t) * t * 56 + t * t * 8 });
  let s = `<path d='M0 8Q60 56 120 8' fill='none' stroke='#5a7a3a' stroke-width='1.6'/>`;
  const N = 11;
  for (let i = 0; i < N; i++) {
    const a = pt((i + 0.5) / N);
    const b = pt((i + 1) / N);
    const ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
    const mx = ((a.x + b.x) / 2).toFixed(1);
    const my = ((a.y + b.y) / 2 + 2.5).toFixed(1);
    s += `<ellipse cx='${mx}' cy='${my}' rx='6' ry='2.4' transform='rotate(${ang.toFixed(0)} ${mx} ${my})' fill='#3f8a4c' stroke='#245a2e' stroke-width='.5'/>`;
  }
  for (let i = 1; i < N; i++) {
    const p = pt(i / N);
    s += flower(p.x, p.y, 1);
  }
  s += `<path d='M60 32V50' stroke='#5a7a3a' stroke-width='1.4'/>`;
  s += flower(60, 38, 0.9) + flower(60, 47, 0.85);
  s += `<circle cx='60' cy='55' r='3' fill='#d8a93a' stroke='#8a5c12' stroke-width='.8'/><path d='M55.5 58q4.5 7 9 0z' fill='#c99a2e'/>`;
  return uri(`<svg xmlns='http://www.w3.org/2000/svg' width='120' height='64' viewBox='0 0 120 64'>${s}</svg>`);
}
export const GARLAND = garland();
