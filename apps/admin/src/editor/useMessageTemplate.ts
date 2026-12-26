import { useCallback, useState } from 'react';
import { DEFAULT_WHATSAPP_TEMPLATES, type Lang } from '@nimantran/shared';

const key = (id: string, lang: Lang) => `nimantran.waTemplate.${id}${lang === 'en' ? '' : `.${lang}`}`;

/** The WhatsApp message for one language, saved on this device. */
export function useMessageTemplate(id: string, lang: Lang = 'en') {
  const [template, setTemplate] = useState(() => localStorage.getItem(key(id, lang)) || DEFAULT_WHATSAPP_TEMPLATES[lang]);
  const save = useCallback(
    (t: string) => {
      setTemplate(t);
      if (t.trim() && t !== DEFAULT_WHATSAPP_TEMPLATES[lang]) localStorage.setItem(key(id, lang), t);
      else localStorage.removeItem(key(id, lang));
    },
    [id, lang],
  );
  return [template, save] as const;
}

/** Both languages at once, for sending to a mixed guest list. */
export function useMessageTemplates(id: string): Record<Lang, string> {
  const [en] = useMessageTemplate(id, 'en');
  const [gu] = useMessageTemplate(id, 'gu');
  return { en, gu };
}
