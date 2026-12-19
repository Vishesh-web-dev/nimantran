import type { ThemeMeta } from '@nimantran/shared';
import { Check, ExternalLink } from 'lucide-react';
import { SITE_URL } from '../lib/config';
import { cn } from '../lib/utils';

export function Swatches({ colors, size = 'md' }: { colors: readonly string[]; size?: 'sm' | 'md' }) {
  return (
    <div className="flex" aria-hidden>
      {colors.map((c, i) => (
        <span
          key={`${c}-${i}`}
          className={cn('rounded-full ring-2 ring-surface', size === 'sm' ? 'size-3.5 -ml-1 first:ml-0' : 'size-6 -ml-1.5 first:ml-0')}
          style={{ background: c }}
        />
      ))}
    </div>
  );
}

export function ThemeCard({
  theme,
  selected,
  onSelect,
}: {
  theme: ThemeMeta;
  selected: boolean;
  onSelect: () => void;
}) {
  const [bg, surface, ink, accent, highlight] = theme.swatches;
  return (
    <div
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-panel border bg-surface transition-[border-color,box-shadow] duration-200',
        selected ? 'border-accent-deep shadow-[0_0_0_2px_var(--color-accent)]' : 'border-line hover:border-ink/30',
      )}
    >
      <button type="button" onClick={onSelect} aria-pressed={selected} className="flex flex-1 flex-col text-left">
        <div className="relative h-24 overflow-hidden" style={{ background: bg }}>
          <div className="absolute -bottom-8 -right-4 size-28 rounded-full opacity-90" style={{ background: surface }} />
          <div className="absolute left-4 top-4 size-9 rounded-full" style={{ background: accent }} />
          <div className="absolute bottom-3 left-4 h-1.5 w-16 rounded-full" style={{ background: highlight }} />
          <div className="absolute bottom-6 left-4 h-1.5 w-24 rounded-full opacity-70" style={{ background: ink }} />
          {selected ? (
            <span className="absolute right-3 top-3 grid size-6 place-items-center rounded-full bg-accent text-ink">
              <Check className="size-4" aria-hidden />
            </span>
          ) : null}
        </div>
        <div className="flex flex-1 flex-col gap-2 p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-xl">{theme.name}</h3>
            <Swatches colors={theme.swatches} size="sm" />
          </div>
          <p className="text-[13px] leading-snug text-muted">{theme.blurb}</p>
          <p className="text-[13px] leading-snug">
            <span className="font-semibold">Opens with: </span>
            <span className="text-muted">{theme.opening}</span>
          </p>
          <div className="mt-auto flex flex-wrap gap-1 pt-1">
            {theme.suits.map((s) => (
              <span key={s} className="rounded-full bg-wash px-2 py-0.5 text-[11.5px] text-muted ring-1 ring-inset ring-line">
                {s}
              </span>
            ))}
          </div>
        </div>
      </button>
      <a
        href={`${SITE_URL}/demo/${theme.id}`}
        target="_blank"
        rel="noreferrer"
        className="flex items-center justify-between border-t border-line px-4 py-2.5 text-[13px] font-semibold text-accent-deep hover:bg-wash"
      >
        See demo
        <ExternalLink className="size-3.5" aria-hidden />
      </a>
    </div>
  );
}
