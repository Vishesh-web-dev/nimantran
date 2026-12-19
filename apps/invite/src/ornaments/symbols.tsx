import type { BlessingSymbol } from '@nimantran/shared';

/** Line-art Ganesha (crown, ears, trunk, lotus seat): drawn stroke by stroke. */
export function Ganesha({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="100" cy="15" r="3.6" />
      <path d="M80 62C82 47 90 36 100 21c10 15 18 26 20 41" />
      <path d="M89 55c5-3 8-7 11-14 3 7 6 11 11 14" />
      <path d="M75 63h50" />
      <path d="M84 63v-2M92 63v-2M100 63v-2M108 63v-2M116 63v-2" />
      <path d="M78 70C60 58 36 66 36 90c0 22 18 34 34 26-6-8-4-20 8-24" />
      <path d="M122 70c18-12 42-4 42 20 0 22-18 34-34 26 6-8 4-20-8-24" />
      <path d="M78 64c-2 20 4 36 16 42M122 64c2 20-4 36-16 42" />
      <path d="M86 84q5-5 10 0M104 84q5-5 10 0" />
      <path d="M95 66q5 14 10 0" />
      <circle cx="100" cy="72.5" r="1.4" fill="currentColor" />
      <path d="M94 106c-2 20 2 40 16 50 12 8 26 2 26-10 0-8-8-12-14-6" />
      <path d="M106 106c-2 16 2 30 12 36" />
      <path d="M84 103c-4 6-4 12-1 17" />
      <path d="M56 187h88" />
      <path d="M70 187c0-11 10-17 22-12M130 187c0-11-10-17-22-12" />
      <path d="M90 187c0-9 4-15 10-19 6 4 10 10 10 19" />
      <path d="M60 180c-6-3-10-2-14 1M140 180c6-3 10-2 14 1" />
    </svg>
  );
}

export function Swastik({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} fill="none" stroke="currentColor" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M100 100V42h52M100 100h58v52M100 100v58H48M100 100H42V48" />
      <g fill="currentColor" stroke="none">
        <circle cx="128" cy="72" r="8" />
        <circle cx="128" cy="128" r="8" />
        <circle cx="72" cy="128" r="8" />
        <circle cx="72" cy="72" r="8" />
      </g>
    </svg>
  );
}

export function Crescent({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M118 36a66 66 0 1 0 46 104A54 54 0 1 1 118 36z" />
      <path d="m146 56 5.6 13.2 14.3 1.2-10.9 9.3 3.3 14-12.3-7.5-12.3 7.5 3.3-14-10.9-9.3 14.3-1.2z" />
    </svg>
  );
}

export function Cross({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M92 30h16v42h34v16h-34v84H92V88H58V72h34z" />
      <path d="M100 18v6M100 176v6M46 80h-6M160 80h-6" />
      <circle cx="100" cy="80" r="40" opacity=".5" />
    </svg>
  );
}

export const GLYPHS: Partial<Record<BlessingSymbol, { text: string; className: string; label: string }>> = {
  om: { text: 'ॐ', className: 'blessing-glyph', label: 'Om' },
  'ik-onkar': { text: 'ੴ', className: 'blessing-glyph', label: 'Ik Onkar' },
};

/** The symbol for the blessing section. SVG ones carry data-draw so they draw themselves. */
export function BlessingMark({ symbol, className = 'blessing-symbol' }: { symbol: BlessingSymbol; className?: string }) {
  if (symbol === 'none') return null;
  const glyph = GLYPHS[symbol];
  if (glyph) {
    return (
      <span className={glyph.className} role="img" aria-label={glyph.label} data-reveal="zoom">
        {glyph.text}
      </span>
    );
  }
  const Svg = symbol === 'ganesha' ? Ganesha : symbol === 'swastik' ? Swastik : symbol === 'bismillah' ? Crescent : Cross;
  return (
    <div className={className} data-draw data-duration="2.6">
      <Svg />
    </div>
  );
}
