import type { ReactNode } from 'react';
import { cn } from '../../lib/utils';

type Tone = 'neutral' | 'success' | 'accent' | 'danger' | 'info';
const tones: Record<Tone, string> = {
  neutral: 'bg-ink/7 text-muted',
  success: 'bg-success-soft text-success',
  accent: 'bg-accent-soft text-accent-deep',
  danger: 'bg-danger-soft text-danger',
  info: 'bg-[#e6eefb] text-[#24508f]',
};

export function Badge({ tone = 'neutral', children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
