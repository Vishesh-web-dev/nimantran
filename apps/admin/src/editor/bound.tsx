import type { ReactNode } from 'react';
import type { MediaRef } from '@nimantran/shared';
import { MediaField } from '../components/MediaField';
import { SelectField, TextArea, TextField } from '../components/ui/Input';
import { Switch } from '../components/ui/Switch';
import type { MediaKind } from '../lib/upload';
import { useEditor } from './EditorContext';

export function getIn(obj: unknown, path: string): unknown {
  let cur: unknown = obj;
  for (const key of path.split('.')) {
    if (cur == null || typeof cur !== 'object') return undefined;
    cur = (cur as Record<string, unknown>)[key];
  }
  return cur;
}

type Common = { path: string; label: string; hint?: ReactNode; fieldClassName?: string };

export function BText({
  path,
  label,
  hint,
  fieldClassName,
  ...rest
}: Common & { placeholder?: string; type?: string; maxLength?: number; inputMode?: 'text' | 'tel' | 'numeric' }) {
  const { draft, update } = useEditor();
  return (
    <TextField
      label={label}
      hint={hint}
      fieldClassName={fieldClassName}
      value={String(getIn(draft, path) ?? '')}
      onChange={(e) => update(path, e.target.value)}
      {...rest}
    />
  );
}

export function BArea({ path, label, hint, fieldClassName, ...rest }: Common & { placeholder?: string; rows?: number; maxLength?: number }) {
  const { draft, update } = useEditor();
  return (
    <TextArea
      label={label}
      hint={hint}
      fieldClassName={fieldClassName}
      value={String(getIn(draft, path) ?? '')}
      onChange={(e) => update(path, e.target.value)}
      {...rest}
    />
  );
}

export function BSelect({
  path,
  label,
  hint,
  fieldClassName,
  options,
  onChanged,
}: Common & { options: Array<{ value: string; label: string }>; onChanged?: (v: string) => void }) {
  const { draft, update } = useEditor();
  return (
    <SelectField
      label={label}
      hint={hint}
      fieldClassName={fieldClassName}
      value={String(getIn(draft, path) ?? '')}
      onChange={(e) => {
        update(path, e.target.value);
        onChanged?.(e.target.value);
      }}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </SelectField>
  );
}

export function BSwitch({ path, label, hint }: Omit<Common, 'fieldClassName'>) {
  const { draft, update } = useEditor();
  return <Switch label={label} hint={hint} checked={Boolean(getIn(draft, path))} onChange={(v) => update(path, v)} />;
}

export function BMedia({
  path,
  label,
  hint,
  kind,
  wide,
}: Omit<Common, 'fieldClassName'> & { kind?: MediaKind; wide?: boolean }) {
  const { draft, update } = useEditor();
  return (
    <MediaField
      label={label}
      hint={hint}
      kind={kind}
      wide={wide}
      value={(getIn(draft, path) as MediaRef | null | undefined) ?? null}
      onChange={(v) => update(path, v)}
    />
  );
}
