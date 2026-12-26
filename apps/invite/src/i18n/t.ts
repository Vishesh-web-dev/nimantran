import type { Lang } from '@nimantran/shared';
import { GU } from './gu';

export type Vars = Record<string, string | number>;
/** Looks up a guest-facing UI string. The English text is the key. */
export type T = (english: string, vars?: Vars) => string;

const fill = (s: string, vars?: Vars) => (vars ? s.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? '')) : s);

export function makeT(lang: Lang): T {
  if (lang === 'en') return fill;
  return (english, vars) => {
    const hit = GU[english];
    if (!hit && import.meta.env.DEV) console.warn(`[i18n] no Gujarati for: ${english}`);
    return fill(hit ?? english, vars);
  };
}
