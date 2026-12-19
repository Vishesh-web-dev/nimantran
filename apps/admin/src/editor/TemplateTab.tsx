import { THEMES } from '@nimantran/shared';
import { useEditor } from './EditorContext';
import { BSelect, BText } from './bound';
import { ThemePicker } from '../components/ThemePicker';
import { Button } from '../components/ui/Button';
import { PageHeader, FormSection, Grid2 } from '../components/ui/Section';

export function TemplateTab() {
  const { draft, update } = useEditor();
  const theme = THEMES[draft.theme];
  return (
    <>
      <PageHeader title="Template & colours" description="The template decides how the invitation opens and feels. Your words and photos stay when you switch." />
      <FormSection title="Template">
        <ThemePicker value={draft.theme} onChange={(t) => update('theme', t)} />
      </FormSection>
      <FormSection title="Accent colour" description={`Used for buttons, highlights and ornaments. ${theme.name} uses ${theme.defaultAccent} unless you choose your own.`}>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-3 rounded-control border border-line bg-surface p-2 pr-4">
            <input type="color" aria-label="Accent colour" value={draft.accent || theme.defaultAccent} onChange={(e) => update('accent', e.target.value)} className="size-10 cursor-pointer rounded-lg border-0 bg-transparent p-0" />
            <span className="text-sm font-semibold tabular-nums">{draft.accent || theme.defaultAccent}</span>
          </label>
          <Button variant="secondary" disabled={!draft.accent} onClick={() => update('accent', '')}>Use template colour</Button>
        </div>
      </FormSection>
      <FormSection title="What is this invitation for?">
        <Grid2>
          <BSelect path="kind" label="Occasion" options={[
            { value: 'wedding', label: 'Wedding' }, { value: 'engagement', label: 'Engagement' },
            { value: 'reception', label: 'Reception' }, { value: 'general', label: 'Something else (general)' },
          ]} />
          {draft.kind === 'general' ? (
            <BText path="title" label="Title of the event" placeholder="Housewarming of the Sharma family" hint="Shown instead of the couple’s names." />
          ) : null}
        </Grid2>
      </FormSection>
    </>
  );
}
