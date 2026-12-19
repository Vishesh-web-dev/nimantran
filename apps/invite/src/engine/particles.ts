/**
 * A small canvas particle engine. Sprites are pre-rendered once per preset
 * into offscreen canvases, so each frame is only drawImage + transforms —
 * cheap enough for mid-range Android phones. The loop pauses when the tab is
 * hidden and when the canvas is scrolled out of view.
 */

export type ParticlePreset = 'marigold' | 'rose' | 'jasmine' | 'gold' | 'stars' | 'embers' | 'none';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  flip: number;
  vflip: number;
  size: number;
  sprite: number;
  alpha: number;
  life: number;
  maxLife: number;
  twinkle: number;
  burst: boolean;
}

type SpriteFactory = () => HTMLCanvasElement[];

function canvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

function petal(colors: [string, string], vein?: string): HTMLCanvasElement {
  const [c, ctx] = canvas(64, 64);
  ctx.translate(32, 32);
  const g = ctx.createRadialGradient(-6, -10, 2, 0, 0, 30);
  g.addColorStop(0, colors[0]);
  g.addColorStop(1, colors[1]);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, -28);
  ctx.bezierCurveTo(20, -22, 22, 12, 0, 28);
  ctx.bezierCurveTo(-22, 12, -20, -22, 0, -28);
  ctx.fill();
  if (vein) {
    ctx.strokeStyle = vein;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.quadraticCurveTo(3, 0, 0, 24);
    ctx.stroke();
  }
  return c;
}

function rosePetal(colors: [string, string]): HTMLCanvasElement {
  const [c, ctx] = canvas(64, 64);
  ctx.translate(32, 34);
  const g = ctx.createLinearGradient(0, -26, 0, 26);
  g.addColorStop(0, colors[0]);
  g.addColorStop(1, colors[1]);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, 24);
  ctx.bezierCurveTo(-26, 8, -24, -22, -8, -24);
  ctx.bezierCurveTo(-2, -25, 0, -20, 0, -18);
  ctx.bezierCurveTo(0, -20, 2, -25, 8, -24);
  ctx.bezierCurveTo(24, -22, 26, 8, 0, 24);
  ctx.fill();
  return c;
}

function jasmine(): HTMLCanvasElement {
  const [c, ctx] = canvas(64, 64);
  ctx.translate(32, 32);
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.rotate((i / 5) * Math.PI * 2);
    const g = ctx.createLinearGradient(0, 0, 0, -26);
    g.addColorStop(0, '#fff8e8');
    g.addColorStop(1, '#ffffff');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, -14, 6.5, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#f3d27a';
  ctx.beginPath();
  ctx.arc(0, 0, 4, 0, Math.PI * 2);
  ctx.fill();
  return c;
}

function glow(color: string, core = '#ffffff', size = 64): HTMLCanvasElement {
  const [c, ctx] = canvas(size, size);
  const r = size / 2;
  const g = ctx.createRadialGradient(r, r, 0, r, r, r);
  g.addColorStop(0, core);
  g.addColorStop(0.25, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return c;
}

function sparkle(color: string): HTMLCanvasElement {
  const [c, ctx] = canvas(64, 64);
  ctx.translate(32, 32);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(3, -3, 0, -28);
    ctx.quadraticCurveTo(-3, -3, 0, 0);
  }
  ctx.fill();
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 14);
  g.addColorStop(0, 'rgba(255,255,255,.95)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, 14, 0, Math.PI * 2);
  ctx.fill();
  return c;
}

const SPRITES: Record<Exclude<ParticlePreset, 'none'>, SpriteFactory> = {
  marigold: () => [
    petal(['#ffc53d', '#f08a00'], 'rgba(160,70,0,.35)'),
    petal(['#ffd766', '#f2a20c'], 'rgba(160,90,0,.3)'),
    petal(['#ff9f1c', '#d9480f'], 'rgba(120,30,0,.35)'),
    rosePetal(['#ff5c8a', '#c8236a']),
  ],
  rose: () => [rosePetal(['#f7c9c9', '#d9778a']), rosePetal(['#f4b6bd', '#b8405c']), rosePetal(['#fde4e1', '#e7a1a9'])],
  jasmine: () => [jasmine(), petal(['#fffdf5', '#f6ead0'])],
  gold: () => [glow('rgba(232,196,120,.85)', '#fff7dd', 48), sparkle('#f1d58c'), glow('rgba(214,168,80,.7)', '#ffeeb8', 32)],
  stars: () => [sparkle('#fff6dc'), glow('rgba(255,244,214,.9)', '#ffffff', 24), glow('rgba(180,200,255,.8)', '#ffffff', 20)],
  embers: () => [glow('rgba(255,176,77,.9)', '#fff1c7', 48), glow('rgba(255,120,60,.75)', '#ffe1b0', 40)],
};

interface PresetConfig {
  density: number; // particles per 100k px²
  max: number;
  size: [number, number];
  speed: [number, number]; // vertical px/s (+ falls, - rises)
  drift: number;
  spin: boolean;
  twinkle: boolean;
  alpha: [number, number];
}

const CONFIG: Record<Exclude<ParticlePreset, 'none'>, PresetConfig> = {
  marigold: { density: 2.2, max: 34, size: [10, 18], speed: [28, 60], drift: 26, spin: true, twinkle: false, alpha: [0.7, 0.95] },
  rose: { density: 2, max: 30, size: [11, 18], speed: [24, 50], drift: 30, spin: true, twinkle: false, alpha: [0.65, 0.9] },
  jasmine: { density: 1.6, max: 24, size: [10, 15], speed: [20, 40], drift: 18, spin: true, twinkle: false, alpha: [0.8, 1] },
  gold: { density: 3.4, max: 60, size: [6, 16], speed: [-14, 10], drift: 10, spin: false, twinkle: true, alpha: [0.35, 0.9] },
  stars: { density: 9, max: 140, size: [3, 11], speed: [0, 0], drift: 0, spin: false, twinkle: true, alpha: [0.25, 1] },
  embers: { density: 2.4, max: 40, size: [6, 18], speed: [-40, -14], drift: 14, spin: false, twinkle: true, alpha: [0.4, 0.95] },
};

const rand = (a: number, b: number) => a + Math.random() * (b - a);

export class ParticleField {
  private ctx: CanvasRenderingContext2D;
  private sprites: HTMLCanvasElement[] = [];
  private particles: Particle[] = [];
  private cfg: PresetConfig | null = null;
  private w = 0;
  private h = 0;
  private dpr = 1;
  private raf = 0;
  private last = 0;
  private visible = true;
  private running = false;
  private observer: IntersectionObserver;
  private onVis = () => this.syncRunning();
  private onResize = () => this.resize();

  constructor(
    private readonly canvasEl: HTMLCanvasElement,
    private preset: ParticlePreset,
    private intensity = 1,
  ) {
    this.ctx = canvasEl.getContext('2d')!;
    this.setPreset(preset);
    this.resize();
    window.addEventListener('resize', this.onResize);
    document.addEventListener('visibilitychange', this.onVis);
    this.observer = new IntersectionObserver((entries) => {
      this.visible = entries.some((e) => e.isIntersecting);
      this.syncRunning();
    });
    this.observer.observe(canvasEl);
    this.syncRunning();
  }

  setPreset(preset: ParticlePreset, intensity = this.intensity) {
    this.preset = preset;
    this.intensity = intensity;
    this.cfg = preset === 'none' ? null : CONFIG[preset];
    this.sprites = preset === 'none' ? [] : SPRITES[preset]();
    this.particles = [];
    this.populate(true);
  }

  private target(): number {
    if (!this.cfg) return 0;
    const small = Math.min(window.innerWidth, window.innerHeight) < 500;
    const n = Math.round(((this.w * this.h) / 100_000) * this.cfg.density * this.intensity * (small ? 0.8 : 1));
    return Math.min(n, Math.round(this.cfg.max * this.intensity));
  }

  private spawn(initial: boolean, burstAt?: { x: number; y: number }): Particle {
    const cfg = this.cfg!;
    const size = rand(cfg.size[0], cfg.size[1]);
    const vy = rand(cfg.speed[0], cfg.speed[1]);
    const rising = vy < 0;
    const p: Particle = {
      x: rand(0, this.w),
      y: initial || cfg.speed[1] === 0 ? rand(0, this.h) : rising ? this.h + size : -size,
      vx: rand(-cfg.drift, cfg.drift) * 0.4,
      vy,
      rot: rand(0, Math.PI * 2),
      vr: cfg.spin ? rand(-1.2, 1.2) : 0,
      flip: rand(0, Math.PI * 2),
      vflip: cfg.spin ? rand(1.2, 3) : 0,
      size,
      sprite: Math.floor(Math.random() * this.sprites.length),
      alpha: rand(cfg.alpha[0], cfg.alpha[1]),
      life: 0,
      maxLife: cfg.twinkle && cfg.speed[1] <= 10 ? rand(4, 9) : Infinity,
      twinkle: rand(0, Math.PI * 2),
      burst: false,
    };
    if (burstAt) {
      const angle = rand(-Math.PI, 0);
      const speed = rand(220, 520);
      p.x = burstAt.x;
      p.y = burstAt.y;
      p.vx = Math.cos(angle) * speed;
      p.vy = Math.sin(angle) * speed;
      p.maxLife = rand(2.4, 3.6);
      p.burst = true;
      p.size = rand(cfg.size[0], cfg.size[1]) * 1.15;
      p.alpha = 1;
    }
    return p;
  }

  private populate(initial: boolean) {
    if (!this.cfg) return;
    const target = this.target();
    while (this.particles.filter((p) => !p.burst).length < target) this.particles.push(this.spawn(initial));
  }

  /** Celebration: a fountain of the preset's sprites from a screen point. */
  burst(x: number, y: number, count = 60) {
    if (!this.cfg) return;
    const rect = this.canvasEl.getBoundingClientRect();
    for (let i = 0; i < count; i++) this.particles.push(this.spawn(false, { x: x - rect.left, y: y - rect.top }));
    this.syncRunning();
  }

  private resize() {
    const rect = this.canvasEl.getBoundingClientRect();
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    this.w = rect.width;
    this.h = rect.height;
    this.canvasEl.width = Math.round(this.w * this.dpr);
    this.canvasEl.height = Math.round(this.h * this.dpr);
    this.populate(true);
  }

  private syncRunning() {
    const should = this.visible && document.visibilityState === 'visible' && (this.cfg !== null || this.particles.length > 0);
    if (should && !this.running) {
      this.running = true;
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.frame);
    } else if (!should && this.running) {
      this.running = false;
      cancelAnimationFrame(this.raf);
    }
  }

  private frame = (now: number) => {
    if (!this.running) return;
    const dt = Math.min((now - this.last) / 1000, 0.05);
    this.last = now;
    const { ctx, cfg } = this;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.w, this.h);
    const t = now / 1000;
    const keep: Particle[] = [];
    for (const p of this.particles) {
      p.life += dt;
      if (p.burst) {
        p.vy += 380 * dt; // gravity
        p.vx *= 0.985;
      } else if (cfg) {
        p.vx += Math.sin(t * 0.7 + p.twinkle) * cfg.drift * 0.02;
        p.vx *= 0.98;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      p.flip += p.vflip * dt;
      let a = p.alpha;
      if (cfg?.twinkle && !p.burst) a *= 0.55 + 0.45 * Math.sin(t * 2.2 + p.twinkle * 3);
      if (p.maxLife !== Infinity) {
        const k = p.life / p.maxLife;
        a *= k < 0.15 ? k / 0.15 : k > 0.75 ? Math.max(0, (1 - k) / 0.25) : 1;
      }
      const out = p.y > this.h + 40 || p.y < -60 || p.x < -60 || p.x > this.w + 60 || p.life > p.maxLife;
      if (out) {
        if (!p.burst && cfg) keep.push(this.spawn(false));
        continue;
      }
      keep.push(p);
      const sprite = this.sprites[p.sprite];
      if (!sprite) continue;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, a));
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      if (p.vflip) ctx.scale(Math.cos(p.flip), 1);
      ctx.drawImage(sprite, -p.size / 2, -p.size / 2, p.size, p.size);
      ctx.restore();
    }
    this.particles = keep;
    if (!cfg && !keep.length) {
      this.running = false;
      return;
    }
    this.raf = requestAnimationFrame(this.frame);
  };

  destroy() {
    this.running = false;
    cancelAnimationFrame(this.raf);
    this.observer.disconnect();
    window.removeEventListener('resize', this.onResize);
    document.removeEventListener('visibilitychange', this.onVis);
  }
}

/** Lets any component trigger a celebration on the page's main particle layer. */
export const particleBus = {
  field: null as ParticleField | null,
  burst(x: number, y: number, count?: number) {
    this.field?.burst(x, y, count);
  },
};
