import { useCallback, useMemo, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { AlertCircle, Check, FileAudio, FileVideo, ImagePlus, Link2, Loader2, Music2, Trash2, UploadCloud } from 'lucide-react';
import type { MediaItem, MediaRef } from '@nimantran/shared';
import { api, errorMessage } from '../lib/api';
import { uploadMedia, type MediaKind } from '../lib/upload';
import { cn, formatBytes, formatDuration } from '../lib/utils';
import { Button } from './ui/Button';
import { Dialog } from './ui/Dialog';
import { TextField } from './ui/Input';
import { ConfirmDialog } from './ui/ConfirmDialog';

const KIND_LABEL: Record<MediaKind, string> = { image: 'Photos', video: 'Videos', audio: 'Music' };
const ACCEPT: Record<MediaKind, string> = {
  image: 'image/jpeg,image/png,image/webp,image/avif,image/gif,image/svg+xml',
  video: 'video/mp4,video/webm,video/quicktime',
  audio: 'audio/mpeg,audio/mp4,audio/aac,audio/ogg,audio/wav,audio/x-m4a',
};

export function mediaToRef(m: MediaItem, previous?: MediaRef | null): MediaRef {
  return {
    url: m.url,
    mediaId: m.id,
    kind: m.kind,
    ...(previous?.alt ? { alt: previous.alt } : {}),
  };
}

interface UploadJob {
  key: string;
  name: string;
  progress: number;
  error?: string;
  done?: boolean;
}

function Thumb({ item }: { item: MediaItem }) {
  if (item.kind === 'image') return <img src={item.url} alt={item.filename} loading="lazy" className="size-full object-cover" />;
  if (item.kind === 'video')
    return (
      <div className="relative size-full bg-ink">
        <video src={`${item.url}#t=0.5`} preload="metadata" muted className="size-full object-cover opacity-80" />
        <FileVideo className="absolute inset-0 m-auto size-7 text-white" aria-hidden />
      </div>
    );
  return (
    <div className="grid size-full place-items-center bg-accent-soft text-accent-deep">
      <FileAudio className="size-8" aria-hidden />
    </div>
  );
}

export function MediaLibraryDialog({
  open,
  onClose,
  invitationId,
  kinds,
  multiple = false,
  title,
  onPick,
}: {
  open: boolean;
  onClose: () => void;
  invitationId: string;
  kinds: MediaKind[];
  multiple?: boolean;
  title?: string;
  onPick: (refs: MediaRef[]) => void;
}) {
  const qc = useQueryClient();
  const [filter, setFilter] = useState<MediaKind | 'all'>('all');
  const [selected, setSelected] = useState<string[]>([]);
  const [jobs, setJobs] = useState<UploadJob[]>([]);
  const [dragging, setDragging] = useState(false);
  const [urlMode, setUrlMode] = useState(false);
  const [url, setUrl] = useState('');
  const [toDelete, setToDelete] = useState<MediaItem | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const list = useQuery({
    queryKey: ['media', invitationId],
    queryFn: () => api.listMedia(invitationId),
    enabled: open,
  });

  const items = useMemo(
    () => (list.data ?? []).filter((m) => m.status === 'ready' && kinds.includes(m.kind) && (filter === 'all' || m.kind === filter)),
    [list.data, kinds, filter],
  );

  const remove = useMutation({
    mutationFn: (m: MediaItem) => api.deleteMedia(m.id),
    onSuccess: (_d, m) => {
      setSelected((s) => s.filter((id) => id !== m.id));
      void qc.invalidateQueries({ queryKey: ['media', invitationId] });
      toast.success('Deleted from your library');
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const upload = useCallback(
    async (files: File[]) => {
      const accepted = files.filter((f) => kinds.some((k) => ACCEPT[k].split(',').includes(f.type)));
      const rejected = files.length - accepted.length;
      if (rejected > 0) {
        toast.error(
          rejected === 1
            ? 'One file was skipped: this picker only takes ' + kinds.map((k) => KIND_LABEL[k].toLowerCase()).join(' or ') + '.'
            : `${rejected} files were skipped: this picker only takes ${kinds.map((k) => KIND_LABEL[k].toLowerCase()).join(' or ')}.`,
        );
      }
      const newIds: string[] = [];
      await Promise.all(
        accepted.map(async (file) => {
          const key = `${file.name}-${Math.random().toString(36).slice(2, 7)}`;
          setJobs((j) => [...j, { key, name: file.name, progress: 0 }]);
          try {
            const item = await uploadMedia(file, invitationId, (p) =>
              setJobs((j) => j.map((x) => (x.key === key ? { ...x, progress: p } : x))),
            );
            newIds.push(item.id);
            setJobs((j) => j.map((x) => (x.key === key ? { ...x, progress: 1, done: true } : x)));
            setTimeout(() => setJobs((j) => j.filter((x) => x.key !== key)), 1200);
          } catch (e) {
            setJobs((j) => j.map((x) => (x.key === key ? { ...x, error: errorMessage(e) } : x)));
          }
        }),
      );
      await qc.invalidateQueries({ queryKey: ['media', invitationId] });
      if (newIds.length) setSelected((s) => (multiple ? [...s, ...newIds] : [newIds[newIds.length - 1]!]));
    },
    [invitationId, kinds, multiple, qc],
  );

  const toggle = (id: string) =>
    setSelected((s) => (multiple ? (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]) : s[0] === id ? [] : [id]));

  const confirm = () => {
    const byId = new Map((list.data ?? []).map((m) => [m.id, m]));
    const refs = selected.map((id) => byId.get(id)).filter((m): m is MediaItem => Boolean(m)).map((m) => mediaToRef(m));
    onPick(refs);
    setSelected([]);
    onClose();
  };

  const useUrl = () => {
    const trimmed = url.trim();
    if (!/^https?:\/\//i.test(trimmed)) {
      toast.error('Paste a full link that starts with https://');
      return;
    }
    onPick([{ url: trimmed, kind: kinds[0] }]);
    setUrl('');
    setUrlMode(false);
    onClose();
  };

  const accept = kinds.map((k) => ACCEPT[k]).join(',');
  const failed = jobs.filter((j) => j.error);

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        size="xl"
        title={title ?? 'Your media library'}
        description="Upload once, reuse anywhere on this invitation. Large photos are shrunk automatically."
        footer={
          <>
            <Button variant="secondary" icon={<Link2 className="size-4" />} onClick={() => setUrlMode((v) => !v)}>
              Use an image link
            </Button>
            <span className="mr-auto" />
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="primary" disabled={selected.length === 0} onClick={confirm}>
              {multiple ? (selected.length ? `Add ${selected.length} selected` : 'Add selected') : 'Use this'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {urlMode ? (
            <div className="flex flex-wrap items-end gap-2 rounded-control bg-wash p-3 ring-1 ring-inset ring-line">
              <TextField
                label="Link to the file"
                hint="Use this if the picture is already online. It won’t be stored in your library."
                placeholder="https://…"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                fieldClassName="min-w-64 flex-1"
                data-autofocus
              />
              <Button variant="primary" onClick={useUrl}>
                Use link
              </Button>
            </div>
          ) : null}

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              void upload(Array.from(e.dataTransfer.files));
            }}
            className={cn(
              'flex flex-col items-center gap-2 rounded-panel border-2 border-dashed px-4 py-7 text-center transition-colors',
              dragging ? 'border-accent bg-accent-soft' : 'border-line bg-wash',
            )}
          >
            <UploadCloud className="size-7 text-accent-deep" aria-hidden />
            <p className="text-sm">
              <span className="font-semibold">Drag files here</span> or{' '}
              <button type="button" className="font-semibold text-accent-deep underline underline-offset-2" onClick={() => input.current?.click()}>
                choose from your device
              </button>
            </p>
            <p className="text-xs text-muted">
              {kinds.includes('image') ? 'Photos up to 15 MB · ' : ''}
              {kinds.includes('video') ? 'Videos up to 200 MB · ' : ''}
              {kinds.includes('audio') ? 'Music up to 30 MB · ' : ''}
              you can pick several at once
            </p>
            <input
              ref={input}
              type="file"
              hidden
              multiple
              accept={accept}
              onChange={(e) => {
                void upload(Array.from(e.target.files ?? []));
                e.target.value = '';
              }}
            />
          </div>

          {jobs.length > 0 ? (
            <ul className="space-y-2" aria-live="polite">
              {jobs.map((j) => (
                <li key={j.key} className="rounded-control border border-line px-3 py-2 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <span className="truncate">{j.name}</span>
                    {j.error ? (
                      <span className="flex items-center gap-1 text-xs text-danger">
                        <AlertCircle className="size-3.5" aria-hidden /> Failed
                      </span>
                    ) : j.done ? (
                      <Check className="size-4 text-success" aria-hidden />
                    ) : (
                      <span className="flex items-center gap-1.5 text-xs text-muted">
                        <Loader2 className="size-3.5 animate-spin" aria-hidden /> {Math.round(j.progress * 100)}%
                      </span>
                    )}
                  </div>
                  {j.error ? (
                    <p className="mt-1 text-[13px] text-danger">{j.error}</p>
                  ) : (
                    <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-line">
                      <div className="h-full bg-accent transition-[width]" style={{ width: `${j.progress * 100}%` }} />
                    </div>
                  )}
                </li>
              ))}
              {failed.length > 0 ? (
                <li>
                  <Button size="sm" variant="ghost" onClick={() => setJobs((j) => j.filter((x) => !x.error))}>
                    Dismiss errors
                  </Button>
                </li>
              ) : null}
            </ul>
          ) : null}

          {kinds.length > 1 ? (
            <div className="flex gap-1.5" role="group" aria-label="Filter by type">
              {(['all', ...kinds] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  aria-pressed={filter === k}
                  onClick={() => setFilter(k)}
                  className={cn(
                    'rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors',
                    filter === k ? 'bg-ink text-white' : 'bg-ink/6 text-muted hover:text-ink',
                  )}
                >
                  {k === 'all' ? 'Everything' : KIND_LABEL[k]}
                </button>
              ))}
            </div>
          ) : null}

          {list.isLoading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {Array.from({ length: 8 }, (_, i) => (
                <div key={i} className="aspect-square animate-pulse rounded-xl bg-line/60" />
              ))}
            </div>
          ) : list.isError ? (
            <p className="text-sm text-danger">
              {errorMessage(list.error)}{' '}
              <button className="font-semibold underline" onClick={() => void list.refetch()}>
                Try again
              </button>
            </p>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-8 text-center text-sm text-muted">
              {kinds.includes('audio') && kinds.length === 1 ? <Music2 className="size-6" /> : <ImagePlus className="size-6" />}
              <p>Nothing here yet. Drop a file above to add your first one.</p>
            </div>
          ) : (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {items.map((m) => {
                const isSel = selected.includes(m.id);
                return (
                  <li key={m.id} className="group relative">
                    <button
                      type="button"
                      onClick={() => toggle(m.id)}
                      onDoubleClick={() => {
                        if (!multiple) {
                          onPick([mediaToRef(m)]);
                          onClose();
                        }
                      }}
                      aria-pressed={isSel}
                      aria-label={`${isSel ? 'Deselect' : 'Select'} ${m.filename}`}
                      className={cn(
                        'block aspect-square w-full overflow-hidden rounded-xl bg-wash ring-offset-2 transition-shadow',
                        isSel ? 'ring-2 ring-accent-deep' : 'ring-1 ring-line hover:ring-ink/30',
                      )}
                    >
                      <Thumb item={m} />
                    </button>
                    {isSel ? (
                      <span className="pointer-events-none absolute left-2 top-2 grid size-6 place-items-center rounded-full bg-accent text-ink shadow">
                        <Check className="size-4" aria-hidden />
                      </span>
                    ) : null}
                    <button
                      type="button"
                      aria-label={`Delete ${m.filename}`}
                      onClick={() => setToDelete(m)}
                      className="absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-ink/70 text-white opacity-0 transition-opacity hover:bg-danger focus-visible:opacity-100 group-hover:opacity-100"
                    >
                      <Trash2 className="size-3.5" aria-hidden />
                    </button>
                    <p className="mt-1.5 truncate text-xs font-medium">{m.filename}</p>
                    <p className="text-[11.5px] text-muted">
                      {formatBytes(m.size)}
                      {m.width && m.height ? ` · ${m.width}×${m.height}` : ''}
                      {m.duration ? ` · ${formatDuration(m.duration)}` : ''}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </Dialog>
      <ConfirmDialog
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        title="Delete this file?"
        confirmLabel="Delete file"
        onConfirm={() => toDelete && remove.mutateAsync(toDelete)}
      >
        <p>
          “{toDelete?.filename}” will be removed from your library. If the invitation still uses it, that spot will show a
          broken image until you pick another.
        </p>
      </ConfirmDialog>
    </>
  );
}
