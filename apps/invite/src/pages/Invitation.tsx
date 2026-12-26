import { normalizeContent, type Lang, type PublicInvitation } from '@nimantran/shared';
import { useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router';
import { liveActions } from '../experience/actions';
import { PageLoader, PageMessage } from '../experience/PageStates';
import { ThemedExperience } from '../experience/ThemedExperience';
import { ApiError, fetchInvitation, recordVisit } from '../lib/api';

export function InvitationPage() {
  const { slug = '', code } = useParams();
  // ?lang=gu or ?lang=en overrides the guest's / invitation's language.
  const [params] = useSearchParams();
  const forced = params.get('lang');
  const lang: Lang | undefined = forced === 'gu' || forced === 'en' ? forced : undefined;
  const [data, setData] = useState<PublicInvitation | null>(null);
  const [error, setError] = useState<ApiError | null>(null);

  useEffect(() => {
    let alive = true;
    setData(null);
    setError(null);
    fetchInvitation(slug, code)
      .then((d) => {
        if (!alive) return;
        setData({ ...d, content: normalizeContent(d.content) });
        recordVisit(slug, d.guest ? code : undefined);
      })
      .catch((e: unknown) => alive && setError(e instanceof ApiError ? e : new ApiError(0, 'ERROR', 'Something went wrong.')));
    return () => {
      alive = false;
    };
  }, [slug, code]);

  const input = useMemo(
    () =>
      data && {
        mode: 'live' as const,
        slug,
        content: data.content,
        guest: data.guest,
        lang,
        rsvp: data.rsvp,
        wishes: data.wishes,
        rsvpClosed: data.rsvpClosed,
        actions: liveActions(slug, data.guest?.code),
      },
    [data, slug, lang],
  );

  if (error) {
    if (error.status === 404) {
      return <PageMessage title="This invitation isn't here" text="The link may be mistyped, or the invitation is not published yet. Please check the link you received, or ask the family to send it again." />;
    }
    return <PageMessage title="We couldn't open the invitation" text={error.message} action={{ href: window.location.href, label: 'Try again' }} />;
  }
  if (!input) return <PageLoader />;
  return <ThemedExperience input={input} />;
}
