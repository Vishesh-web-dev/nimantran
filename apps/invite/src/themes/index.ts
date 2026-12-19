import type { ThemeId } from '@nimantran/shared';
import type { ThemeModule } from '../experience/context';

type Loader = () => Promise<{ default: ThemeModule }>;

/** Each template is its own chunk (with its fonts and art), loaded on demand. */
const LOADERS: Record<ThemeId, Loader> = {
  haveli: () => import('./haveli'),
  chandni: () => import('./chandni'),
  mangalam: () => import('./mangalam'),
  noor: () => import('./noor'),
  gulaab: () => import('./gulaab'),
};

const cache = new Map<ThemeId, ThemeModule>();

export function cachedTheme(id: ThemeId): ThemeModule | undefined {
  return cache.get(id);
}

export async function loadTheme(id: ThemeId): Promise<ThemeModule> {
  const hit = cache.get(id);
  if (hit) return hit;
  const mod = (await (LOADERS[id] ?? LOADERS.haveli)()).default;
  cache.set(id, mod);
  return mod;
}
