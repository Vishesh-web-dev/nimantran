import { useCallback, useState } from 'react';
import { DEFAULT_WHATSAPP_TEMPLATE } from '@nimantran/shared';

const key = (id: string) => `nimantran.waTemplate.${id}`;

export function useMessageTemplate(id: string) {
  const [template, setTemplate] = useState(() => localStorage.getItem(key(id)) || DEFAULT_WHATSAPP_TEMPLATE);
  const save = useCallback(
    (t: string) => {
      setTemplate(t);
      if (t.trim() && t !== DEFAULT_WHATSAPP_TEMPLATE) localStorage.setItem(key(id), t);
      else localStorage.removeItem(key(id));
    },
    [id],
  );
  return [template, save] as const;
}
