/**
 * Background music (an <audio> element with fades) and small synthesized
 * sound effects for the opening moments. Browsers only allow audio after a
 * user gesture, which is exactly what each template's "tap to open" is.
 */

type Listener = (state: MusicState) => void;
export interface MusicState {
  available: boolean;
  playing: boolean;
  title: string;
}

class Music {
  private el: HTMLAudioElement | null = null;
  private src = '';
  private fade = 0;
  private listeners = new Set<Listener>();
  state: MusicState = { available: false, playing: false, title: '' };

  private emit() {
    for (const l of this.listeners) l(this.state);
  }

  subscribe(l: Listener): () => void {
    this.listeners.add(l);
    l(this.state);
    return () => this.listeners.delete(l);
  }

  load(src: string, title: string) {
    if (src === this.src) {
      this.state = { ...this.state, title };
      this.emit();
      return;
    }
    this.stop(true);
    this.src = src;
    if (!src) {
      this.state = { available: false, playing: false, title: '' };
      this.emit();
      return;
    }
    const el = new Audio();
    el.src = src;
    el.loop = true;
    el.preload = 'metadata'; // stream on play; saves data for guests who never tap
    el.crossOrigin = 'anonymous';
    el.volume = 0;
    el.addEventListener('error', () => {
      this.state = { available: false, playing: false, title };
      this.emit();
    });
    el.addEventListener('pause', () => {
      this.state = { ...this.state, playing: false };
      this.emit();
    });
    el.addEventListener('play', () => {
      this.state = { ...this.state, playing: true };
      this.emit();
    });
    this.el = el;
    this.state = { available: true, playing: false, title };
    this.emit();
  }

  /** Must be called from inside a user gesture the first time. */
  play(volume = 0.55) {
    const el = this.el;
    if (!el) return;
    if (this.mutedByUser()) return;
    void el.play().then(
      () => this.rampTo(volume, 2200),
      () => undefined,
    );
  }

  toggle() {
    const el = this.el;
    if (!el) return;
    if (el.paused) {
      try {
        localStorage.removeItem('nim:muted');
      } catch {
        /* private mode */
      }
      void el.play().then(() => this.rampTo(0.55, 900));
    } else {
      try {
        localStorage.setItem('nim:muted', '1');
      } catch {
        /* private mode */
      }
      this.rampTo(0, 500, () => el.pause());
    }
  }

  /** Quiet the music while a video plays, then bring it back. */
  duck(on: boolean) {
    if (!this.el || this.el.paused) return;
    this.rampTo(on ? 0.08 : 0.55, 600);
  }

  stop(immediate = false) {
    const el = this.el;
    if (!el) return;
    if (immediate) {
      el.pause();
      el.src = '';
      this.el = null;
      return;
    }
    this.rampTo(0, 600, () => el.pause());
  }

  private mutedByUser(): boolean {
    try {
      return localStorage.getItem('nim:muted') === '1';
    } catch {
      return false;
    }
  }

  private rampTo(target: number, ms: number, done?: () => void) {
    const el = this.el;
    if (!el) return;
    cancelAnimationFrame(this.fade);
    const from = el.volume;
    const start = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - start) / ms);
      el.volume = Math.max(0, Math.min(1, from + (target - from) * k));
      if (k < 1) this.fade = requestAnimationFrame(step);
      else done?.();
    };
    this.fade = requestAnimationFrame(step);
  }
}

export const music = new Music();

/* ─────────────────────────── Synthesized effects ─────────────────────────── */

let ctx: AudioContext | null = null;
function audio(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function sfxMuted(): boolean {
  try {
    return localStorage.getItem('nim:muted') === '1';
  } catch {
    return false;
  }
}

/** A brass temple bell: inharmonic partials with long exponential decay. */
export function bell(freq = 520, gain = 0.22, when = 0) {
  const ac = audio();
  if (!ac || sfxMuted()) return;
  const t0 = ac.currentTime + when;
  const out = ac.createGain();
  out.gain.value = gain;
  out.connect(ac.destination);
  const partials: Array<[number, number, number]> = [
    [1, 1, 3.2],
    [2.0, 0.55, 2.4],
    [2.76, 0.42, 1.8],
    [5.4, 0.22, 1.1],
    [8.93, 0.12, 0.7],
  ];
  for (const [ratio, amp, decay] of partials) {
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq * ratio * (1 + (Math.random() - 0.5) * 0.004);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(amp, t0 + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + decay);
    osc.connect(g).connect(out);
    osc.start(t0);
    osc.stop(t0 + decay + 0.1);
  }
}

/** Wind chimes: a few bright bell notes from a pentatonic set. */
export function chimes(count = 5, base = 880) {
  const scale = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2];
  for (let i = 0; i < count; i++) {
    bell(base * scale[Math.floor(Math.random() * scale.length)]!, 0.06, i * (0.12 + Math.random() * 0.18));
  }
}

function noise(ac: AudioContext, seconds: number): AudioBuffer {
  const buf = ac.createBuffer(1, Math.floor(ac.sampleRate * seconds), ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buf;
}

/** Soft airy sweep, for doors/curtains opening. */
export function whoosh(duration = 1.4, gain = 0.12) {
  const ac = audio();
  if (!ac || sfxMuted()) return;
  const t0 = ac.currentTime;
  const src = ac.createBufferSource();
  src.buffer = noise(ac, duration);
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 0.8;
  filter.frequency.setValueAtTime(300, t0);
  filter.frequency.exponentialRampToValueAtTime(2400, t0 + duration * 0.6);
  filter.frequency.exponentialRampToValueAtTime(600, t0 + duration);
  const g = ac.createGain();
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + duration * 0.35);
  g.gain.linearRampToValueAtTime(0, t0 + duration);
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t0);
}

/** Wax seal snapping. */
export function crack(gain = 0.35) {
  const ac = audio();
  if (!ac || sfxMuted()) return;
  const t0 = ac.currentTime;
  const src = ac.createBufferSource();
  src.buffer = noise(ac, 0.12);
  const filter = ac.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = 1200;
  const g = ac.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.1);
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t0);
}

/** Unlocks the audio context inside a user gesture. */
export function unlockAudio() {
  audio();
}
