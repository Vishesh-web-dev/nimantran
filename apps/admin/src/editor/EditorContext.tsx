import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  PREVIEW_CONTENT,
  PREVIEW_READY,
  isPreviewMessage,
  mergeTranslations,
  missingTranslations,
  type InvitationContent,
  type Lang,
  type InvitationDetail,
  type SectionKey,
} from '@nimantran/shared';
import { api, ApiError, errorMessage } from '../lib/api';
import { SITE_ORIGIN, SITE_URL } from '../lib/config';

export type SaveStatus = 'saved' | 'dirty' | 'saving' | 'error' | 'conflict';

export interface InvitationMeta {
  id: string;
  slug: string;
  title: string;
  status: InvitationDetail['status'];
  hasUnpublishedChanges: boolean;
  publishedAt: string | null;
}

interface EditorContextValue {
  meta: InvitationMeta;
  draft: InvitationContent;
  status: SaveStatus;
  saveError: string | null;
  /** Replace a value by dotted path ("couple.bride.name", "events.2.date"), or transform the whole draft. */
  update: {
    (path: string, value: unknown): void;
    (updater: (draft: InvitationContent) => InvitationContent): void;
  };
  retrySave: () => void;
  /** Saves any pending changes right now. Resolves true when the server has the latest draft. */
  flush: () => Promise<boolean>;
  publish: () => Promise<InvitationMeta | null>;
  applyDetail: (detail: InvitationDetail) => void;
  publishing: boolean;
  /** Which section of the page the preview should show for the current tab. */
  setPreviewSection: (s: SectionKey | null) => void;
  /** Language the preview shows (null = the general link's language). */
  previewLang: Lang | null;
  setPreviewLang: (lang: Lang | null) => void;
  /** Translates every line that has no Gujarati yet. Resolves with how many were added. */
  translateMissing: () => Promise<number>;
  translating: boolean;
  openFullPreview: () => void;
  reload: () => void;
}

const Ctx = createContext<EditorContextValue | null>(null);

export function useEditor(): EditorContextValue {
  const v = useContext(Ctx);
  if (!v) throw new Error('useEditor must be used inside <EditorProvider>');
  return v;
}

function setIn(obj: unknown, path: string[], value: unknown): unknown {
  const [head, ...rest] = path;
  if (head === undefined) return value;
  if (Array.isArray(obj)) {
    const copy = obj.slice();
    const i = Number(head);
    copy[i] = setIn(copy[i], rest, value);
    return copy;
  }
  const record = (obj && typeof obj === 'object' ? obj : {}) as Record<string, unknown>;
  return { ...record, [head]: setIn(record[head], rest, value) };
}

const metaOf = (d: InvitationDetail): InvitationMeta => ({
  id: d.id,
  slug: d.slug,
  title: d.title,
  status: d.status,
  hasUnpublishedChanges: d.hasUnpublishedChanges,
  publishedAt: d.publishedAt,
});

export function EditorProvider({
  detail,
  onReload,
  children,
}: {
  detail: InvitationDetail;
  onReload: () => void;
  children: ReactNode;
}) {
  const qc = useQueryClient();
  const [meta, setMeta] = useState<InvitationMeta>(() => metaOf(detail));
  const [draft, setDraft] = useState<InvitationContent>(detail.draft);
  const [status, setStatus] = useState<SaveStatus>('saved');
  const [saveError, setSaveError] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [previewLang, setPreviewLangState] = useState<Lang | null>(null);
  const previewLangRef = useRef<Lang | null>(null);
  const [translating, setTranslating] = useState(false);

  const id = detail.id;
  const draftRef = useRef(draft);
  const versionRef = useRef(detail.draftVersion);
  const dirtyRef = useRef(false);
  const savingRef = useRef<Promise<boolean> | null>(null);
  const conflictRef = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const save = useCallback((): Promise<boolean> => {
    clearTimeout(timer.current);
    if (savingRef.current) return savingRef.current;
    if (!dirtyRef.current) return Promise.resolve(!conflictRef.current);
    if (conflictRef.current) return Promise.resolve(false);

    const run = async (): Promise<boolean> => {
      let ok = true;
      while (dirtyRef.current && ok) {
        const sent = draftRef.current;
        dirtyRef.current = false;
        setStatus('saving');
        try {
          const res = await api.saveDraft(id, sent, versionRef.current);
          versionRef.current = res.draftVersion;
          setMeta((m) => ({ ...m, ...metaOf(res), title: m.title }));
          setSaveError(null);
        } catch (e) {
          dirtyRef.current = true;
          ok = false;
          if (e instanceof ApiError && e.code === 'CONFLICT') {
            conflictRef.current = true;
            setStatus('conflict');
          } else {
            setSaveError(errorMessage(e));
            setStatus('error');
          }
        }
      }
      if (ok) setStatus(dirtyRef.current ? 'dirty' : 'saved');
      savingRef.current = null;
      return ok;
    };
    savingRef.current = run();
    return savingRef.current;
  }, [id]);

  const update = useCallback(
    ((a: string | ((d: InvitationContent) => InvitationContent), value?: unknown) => {
      const next =
        typeof a === 'function' ? a(draftRef.current) : (setIn(draftRef.current, a.split('.'), value) as InvitationContent);
      draftRef.current = next;
      dirtyRef.current = true;
      setDraft(next);
      if (!conflictRef.current && !savingRef.current) {
        setStatus('dirty');
        setSaveError(null);
      }
      clearTimeout(timer.current);
      timer.current = setTimeout(() => void save(), 1200);
    }) as EditorContextValue['update'],
    [save],
  );

  const retrySave = useCallback(() => {
    setSaveError(null);
    void save();
  }, [save]);

  const applyDetail = useCallback(
    (d: InvitationDetail) => {
      setMeta(metaOf(d));
      void qc.invalidateQueries({ queryKey: ['invitations'] });
    },
    [qc],
  );

  const translateMissing = useCallback(async (): Promise<number> => {
    const todo = missingTranslations(draftRef.current);
    if (!todo.length) return 0;
    setTranslating(true);
    try {
      const { texts } = await api.translate(todo);
      const auto = Object.fromEntries(todo.map((t, i) => [t, texts[i] ?? '']).filter(([, v]) => v));
      // Merge into whatever the draft is now (the couple may have typed meanwhile).
      update((d) => ({ ...d, i18n: { ...d.i18n, gu: mergeTranslations(d, auto) } }));
      return Object.keys(auto).length;
    } finally {
      setTranslating(false);
    }
  }, [update]);

  /** Gujarati is in use when the general link is Gujarati, lines were translated before, or a guest reads Gujarati. */
  const gujaratiInUse = useCallback(async () => {
    const d = draftRef.current;
    if (d.i18n.defaultLang === 'gu' || Object.keys(d.i18n.gu).length > 0) return true;
    try {
      const guests = await qc.fetchQuery({ queryKey: ['guests', id], queryFn: () => api.listGuests(id), staleTime: 30_000 });
      return guests.some((g) => g.lang === 'gu');
    } catch {
      return false;
    }
  }, [id, qc]);

  const publish = useCallback(async () => {
    setPublishing(true);
    try {
      // Guests reading Gujarati must never meet a line that was never translated.
      if (missingTranslations(draftRef.current).length && (await gujaratiInUse())) {
        try {
          await translateMissing();
        } catch {
          // Publish anyway: untranslated lines fall back to English. The Language tab shows what is left.
        }
      }
      const ok = await save();
      if (!ok) return null;
      const res = await api.publish(id);
      versionRef.current = res.draftVersion;
      const m = metaOf(res);
      setMeta(m);
      void qc.invalidateQueries({ queryKey: ['invitations'] });
      return m;
    } finally {
      setPublishing(false);
    }
  }, [id, qc, save, gujaratiInUse, translateMissing]);

  // Save on the way out and warn before the tab closes with unsaved work.
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirtyRef.current || savingRef.current) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', warn);
    return () => {
      window.removeEventListener('beforeunload', warn);
      clearTimeout(timer.current);
      if (dirtyRef.current && !conflictRef.current) void save();
    };
  }, [save]);

  /* ── Live preview hub ── */
  const targets = useRef(new Set<Window>());
  const sectionRef = useRef<SectionKey | null>(null);
  const post = useCallback((w: Window, scrollTo: SectionKey | null) => {
    try {
      w.postMessage(
        { type: PREVIEW_CONTENT, content: draftRef.current, guest: null, skipIntro: true, scrollTo, lang: previewLangRef.current ?? undefined },
        SITE_ORIGIN,
      );
    } catch {
      targets.current.delete(w);
    }
  }, []);
  const broadcast = useCallback(
    (scrollTo: SectionKey | null) => {
      for (const w of targets.current) {
        if (w.closed) targets.current.delete(w);
        else post(w, scrollTo);
      }
    },
    [post],
  );

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== SITE_ORIGIN || !isPreviewMessage(e.data) || e.data.type !== PREVIEW_READY) return;
      const w = e.source as Window | null;
      if (!w) return;
      targets.current.add(w);
      post(w, sectionRef.current);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [post]);

  // Re-post (debounced) on every edit.
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const t = setTimeout(() => broadcast(null), 400);
    return () => clearTimeout(t);
  }, [draft, broadcast]);

  const setPreviewSection = useCallback(
    (s: SectionKey | null) => {
      if (sectionRef.current === s) return;
      sectionRef.current = s;
      if (s) broadcast(s);
    },
    [broadcast],
  );

  const setPreviewLang = useCallback(
    (lang: Lang | null) => {
      if (previewLangRef.current === lang) return;
      previewLangRef.current = lang;
      setPreviewLangState(lang);
      broadcast(null);
    },
    [broadcast],
  );

  const openFullPreview = useCallback(() => {
    const w = window.open(`${SITE_URL}/preview`, 'nimantran-preview');
    if (w) targets.current.add(w);
  }, []);

  const value = useMemo<EditorContextValue>(
    () => ({
      meta,
      draft,
      status,
      saveError,
      update,
      retrySave,
      flush: save,
      publish,
      applyDetail,
      publishing,
      setPreviewSection,
      previewLang,
      setPreviewLang,
      translateMissing,
      translating,
      openFullPreview,
      reload: onReload,
    }),
    [meta, draft, status, saveError, update, retrySave, save, publish, applyDetail, publishing, setPreviewSection, previewLang, setPreviewLang, translateMissing, translating, openFullPreview, onReload],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
