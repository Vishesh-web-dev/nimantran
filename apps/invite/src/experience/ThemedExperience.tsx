import type { SectionKey, ThemeId } from '@nimantran/shared';
import { useEffect, useState } from 'react';
import { cachedTheme, loadTheme } from '../themes';
import type { BuildInput } from './build';
import type { ThemeModule } from './context';
import { Experience } from './Experience';
import { PageLoader } from './PageStates';

/** Loads the template chunk, then renders the experience. Re-mounts when the template changes. */
export function ThemedExperience({ input, skipIntro, scrollTo }: { input: Omit<BuildInput, 'opened'>; skipIntro?: boolean; scrollTo?: SectionKey | null }) {
  const id: ThemeId = input.content.theme;
  const [loaded, setLoaded] = useState<{ id: ThemeId; theme: ThemeModule } | null>(() => {
    const t = cachedTheme(id);
    return t ? { id, theme: t } : null;
  });

  useEffect(() => {
    let alive = true;
    void loadTheme(id).then((theme) => alive && setLoaded({ id, theme }));
    return () => {
      alive = false;
    };
  }, [id]);

  if (!loaded || loaded.id !== id) return <PageLoader />;
  return <Experience key={id} input={input} theme={loaded.theme} skipIntro={skipIntro} scrollTo={scrollTo} />;
}
