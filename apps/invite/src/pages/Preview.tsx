import { normalizeContent, PREVIEW_CONTENT, PREVIEW_READY, isPreviewMessage, type InvitationContent, type Lang, type PublicGuest, type SectionKey } from '@nimantran/shared';
import { useEffect, useMemo, useState } from 'react';
import { simulatedActions } from '../experience/actions';
import { PageLoader } from '../experience/PageStates';
import { ThemedExperience } from '../experience/ThemedExperience';
import { ADMIN_ORIGINS } from '../lib/config';

function allowed(origin: string): boolean {
  return origin === window.location.origin || ADMIN_ORIGINS.includes(origin);
}

/** /preview — renders whatever the admin editor sends over postMessage. */
export function PreviewPage() {
  const [content, setContent] = useState<InvitationContent | null>(null);
  const [guest, setGuest] = useState<PublicGuest | null>(null);
  const [skipIntro, setSkipIntro] = useState(true);
  const [scrollTo, setScrollTo] = useState<SectionKey | null>(null);
  const [lang, setLang] = useState<Lang | undefined>(undefined);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (!allowed(e.origin) || !isPreviewMessage(e.data) || e.data.type !== PREVIEW_CONTENT) return;
      setContent(normalizeContent(e.data.content));
      setGuest(e.data.guest ?? null);
      setSkipIntro(e.data.skipIntro ?? true);
      setScrollTo(e.data.scrollTo ?? null);
      setLang(e.data.lang);
    };
    window.addEventListener('message', onMessage);
    const host = window.parent !== window ? window.parent : window.opener;
    // Announce ourselves to whichever window opened us; it answers with content.
    (host as Window | null)?.postMessage({ type: PREVIEW_READY }, '*');
    return () => window.removeEventListener('message', onMessage);
  }, []);

  const input = useMemo(
    () => content && { mode: 'preview' as const, slug: 'preview', content, guest, lang, actions: simulatedActions },
    [content, guest, lang],
  );

  if (!input) return <PageLoader label="Waiting for the editor" />;
  return <ThemedExperience input={input} skipIntro={skipIntro} scrollTo={scrollTo} />;
}
