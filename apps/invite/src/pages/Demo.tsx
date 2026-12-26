import { demoContent, THEME_IDS, type ThemeId } from '@nimantran/shared';
import { useMemo } from 'react';
import { useParams, useSearchParams } from 'react-router';
import { simulatedActions } from '../experience/actions';
import { PageMessage } from '../experience/PageStates';
import { ThemedExperience } from '../experience/ThemedExperience';

const SAMPLE_WISHES = [
  { id: 'w1', name: 'Meenakshi aunty', message: 'Wishing you both a lifetime of love, laughter and chai together. Bahut bahut badhai!', createdAt: '2027-01-02T10:00:00Z' },
  { id: 'w2', name: 'Kunal', message: 'Finally! Save me a seat right in front of the dance floor.', createdAt: '2027-01-03T10:00:00Z' },
  { id: 'w3', name: 'The Iyer family', message: 'May your home always be full of music, food and friends. See you at the mandap!', createdAt: '2027-01-04T10:00:00Z' },
];

/** /demo/:theme — the sample invitation for a template. Add ?guest=Name to see a personal link. */
export function DemoPage() {
  const { theme = 'haveli' } = useParams();
  const [params] = useSearchParams();
  const guestName = params.get('guest');
  const lang = params.get('lang') === 'gu' ? ('gu' as const) : undefined;
  const valid = (THEME_IDS as readonly string[]).includes(theme);

  const input = useMemo(() => {
    if (!valid) return null;
    const content = demoContent(theme as ThemeId);
    return {
      mode: 'demo' as const,
      slug: `demo-${theme}`,
      content,
      guest: guestName ? { code: 'demo', name: guestName, lang: lang ?? ('en' as const), maxGuests: 4, personalMessage: '' } : null,
      lang,
      wishes: SAMPLE_WISHES,
      actions: simulatedActions,
    };
  }, [theme, guestName, valid, lang]);

  if (!input) return <PageMessage title="No such template" text="Pick one of the templates on the home page." action={{ href: '/', label: 'See all templates' }} />;
  return <ThemedExperience input={input} skipIntro={params.has('nointro')} />;
}
