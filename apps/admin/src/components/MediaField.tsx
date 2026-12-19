import { useState, type ReactNode } from 'react';
import { FileAudio, FileVideo, ImagePlus, Replace, Trash2 } from 'lucide-react';
import type { MediaRef } from '@nimantran/shared';
import type { MediaKind } from '../lib/upload';
import { useEditor } from '../editor/EditorContext';
import { Button } from './ui/Button';
import { MediaLibraryDialog } from './MediaLibrary';
import { cn } from '../lib/utils';

function Preview({ value, kind }: { value: MediaRef; kind: MediaKind }) {
  const k = value.kind ?? kind;
  if (k === 'video')
    return (
      <div className="relative size-full bg-ink">
        <video src={`${value.url}#t=0.5`} preload="metadata" muted className="size-full object-cover opacity-80" />
        <FileVideo className="absolute inset-0 m-auto size-6 text-white" aria-hidden />
      </div>
    );
  if (k === 'audio')
    return (
      <div className="grid size-full place-items-center bg-accent-soft text-accent-deep">
        <FileAudio className="size-7" aria-hidden />
      </div>
    );
  return <img src={value.url} alt={value.alt ?? ''} className="size-full object-cover" />;
}

export function MediaField({
  label,
  hint,
  value,
  onChange,
  kind = 'image',
  emptyLabel,
  className,
  wide,
  extra,
}: {
  label: string;
  hint?: ReactNode;
  value: MediaRef | null;
  onChange: (v: MediaRef | null) => void;
  kind?: MediaKind;
  emptyLabel?: string;
  className?: string;
  wide?: boolean;
  extra?: ReactNode;
}) {
  const { meta } = useEditor();
  const [open, setOpen] = useState(false);
  const noun = kind === 'image' ? 'photo' : kind === 'video' ? 'video' : 'track';
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <span className="text-[13px] font-semibold">{label}</span>
      <div className="flex items-center gap-3 rounded-control border border-line bg-surface p-2.5">
        <div
          className={cn(
            'shrink-0 overflow-hidden rounded-lg bg-wash ring-1 ring-inset ring-line',
            wide ? 'h-16 w-28' : 'size-16',
          )}
        >
          {value ? (
            <Preview value={value} kind={kind} />
          ) : (
            <div className="grid size-full place-items-center text-muted">
              <ImagePlus className="size-5" aria-hidden />
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] text-muted">
            {value ? (value.mediaId ? 'From your library' : value.url) : (emptyLabel ?? `No ${noun} chosen`)}
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            <Button size="sm" variant="secondary" icon={value ? <Replace className="size-3.5" /> : <ImagePlus className="size-3.5" />} onClick={() => setOpen(true)}>
              {value ? 'Change' : `Choose ${noun}`}
            </Button>
            {value ? (
              <Button size="sm" variant="ghost" icon={<Trash2 className="size-3.5" />} onClick={() => onChange(null)}>
                Remove
              </Button>
            ) : null}
          </div>
        </div>
      </div>
      {extra}
      {hint ? <p className="text-[13px] leading-snug text-muted">{hint}</p> : null}
      <MediaLibraryDialog
        open={open}
        onClose={() => setOpen(false)}
        invitationId={meta.id}
        kinds={[kind]}
        title={`Choose a ${noun}`}
        onPick={(refs) => {
          const r = refs[0];
          if (r) onChange({ ...r, ...(value?.alt ? { alt: value.alt } : {}) });
        }}
      />
    </div>
  );
}
