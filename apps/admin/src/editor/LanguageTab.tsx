import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Copy, Languages, RotateCcw } from 'lucide-react';
import { inviteUrl, missingTranslations, translatableFields, type Lang } from '@nimantran/shared';
import { api, errorMessage } from '../lib/api';
import { SITE_URL } from '../lib/config';
import { copyText } from '../lib/utils';
import { useEditor } from './EditorContext';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { controlClass } from '../components/ui/Field';
import { SelectField } from '../components/ui/Input';
import { FormSection, PageHeader } from '../components/ui/Section';

/** One English line and its Gujarati, editable. */
function LineRow({ label, english }: { label: string; english: string }) {
  const { draft, update } = useEditor();
  const id = useId();
  const key = english.trim();
  const entry = draft.i18n.gu[key];
  const [resetting, setResetting] = useState(false);

  const write = (text: string) =>
    update((d) => ({ ...d, i18n: { ...d.i18n, gu: { ...d.i18n.gu, [key]: { text, manual: true } } } }));

  const restoreAutomatic = async () => {
    setResetting(true);
    try {
      const { texts } = await api.translate([key]);
      const text = texts[0] ?? '';
      update((d) => ({ ...d, i18n: { ...d.i18n, gu: { ...d.i18n.gu, [key]: { text } } } }));
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setResetting(false);
    }
  };

  const rows = Math.min(8, Math.max(1, english.split('\n').length, Math.ceil(english.length / 60)));
  return (
    <div className="rounded-control border border-line bg-surface p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={id} className="text-[13px] font-semibold">
          {label}
        </label>
        {entry?.manual ? (
          <span className="flex items-center gap-2">
            <Badge tone="accent">Written by you</Badge>
            <button type="button" onClick={() => void restoreAutomatic()} disabled={resetting} className="inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-ink disabled:opacity-50">
              <RotateCcw className={resetting ? 'size-3 animate-spin' : 'size-3'} aria-hidden /> Use automatic
            </button>
          </span>
        ) : null}
      </div>
      <p className="mt-1 whitespace-pre-line text-sm text-muted">{english}</p>
      <textarea
        id={id}
        lang="gu"
        rows={rows}
        value={entry?.text ?? ''}
        placeholder="Not translated yet"
        onChange={(e) => write(e.target.value)}
        className={`${controlClass} mt-2 resize-y py-2 leading-relaxed`}
      />
    </div>
  );
}

export function LanguageTab() {
  const { draft, update, meta, translateMissing, translating, setPreviewLang } = useEditor();
  const fields = useMemo(() => translatableFields(draft), [draft]);
  const missing = useMemo(() => missingTranslations(draft).length, [draft]);
  const unique = useMemo(() => new Set(fields.map((f) => f.text.trim())).size, [fields]);
  const groups = useMemo(() => {
    const seen = new Set<string>();
    const out = new Map<string, Array<{ label: string; text: string }>>();
    for (const f of fields) {
      const k = f.text.trim();
      if (seen.has(k)) continue; // the same words share one translation
      seen.add(k);
      if (!out.has(f.group)) out.set(f.group, []);
      out.get(f.group)!.push({ label: f.label, text: f.text });
    }
    return [...out.entries()];
  }, [fields]);

  const run = async () => {
    try {
      const n = await translateMissing();
      if (n) toast.success(`${n} line${n === 1 ? '' : 's'} translated`);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  // Show the Gujarati page while working here, and translate anything new on arrival.
  const ran = useRef(false);
  useEffect(() => {
    setPreviewLang('gu');
    if (!ran.current && missing > 0) {
      ran.current = true;
      void run();
    }
    return () => setPreviewLang(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const guLink = `${inviteUrl(SITE_URL, meta.slug)}?lang=gu`;
  const done = unique - missing;

  return (
    <>
      <PageHeader
        title="Language"
        description="Write everything in English. Guests who read Gujarati see it translated. Check the Gujarati below and rewrite any line in your own words."
      />
      <FormSection title="Which language guests see">
        <SelectField
          label="General link"
          value={draft.i18n.defaultLang}
          onChange={(e) => update('i18n.defaultLang', e.target.value as Lang)}
          hint="Personal links open in each guest’s own language. Choose it when you add a guest, or add a “language” column to your CSV."
        >
          <option value="en">English</option>
          <option value="gu">ગુજરાતી (Gujarati)</option>
        </SelectField>
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
          <span>Want to share both? The general link in Gujarati is</span>
          <code className="rounded bg-wash px-1.5 py-0.5 text-[13px] text-ink">{guLink.replace(/^https?:\/\//, '')}</code>
          <Button size="sm" variant="ghost" icon={<Copy className="size-3.5" />} onClick={() => copyText(guLink, 'Gujarati link copied')}>
            Copy
          </Button>
        </div>
      </FormSection>

      <FormSection
        title="Gujarati text"
        description={
          unique === 0
            ? 'Nothing to translate yet. Add names, events and other details first.'
            : missing === 0
              ? `All ${unique} lines are in Gujarati. Names are written out in Gujarati letters. Edit any line that doesn’t sound right.`
              : `${done} of ${unique} lines are in Gujarati. New lines are translated when you publish, or now.`
        }
        action={
          <Button variant="accent" size="sm" icon={<Languages className="size-4" />} loading={translating} disabled={missing === 0} onClick={() => void run()}>
            {missing ? `Translate ${missing} new line${missing === 1 ? '' : 's'}` : 'All translated'}
          </Button>
        }
      >
        {groups.map(([group, rows]) => (
          <div key={group} className="space-y-2.5">
            <h3 className="pt-3 text-sm font-semibold text-muted">{group}</h3>
            {rows.map((r) => (
              <LineRow key={r.text.trim()} label={r.label} english={r.text} />
            ))}
          </div>
        ))}
      </FormSection>
    </>
  );
}
