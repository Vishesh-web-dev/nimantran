import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Download, Trash2, ClipboardCheck } from 'lucide-react';
import type { Rsvp, RsvpAttending } from '@nimantran/shared';
import { api, errorMessage } from '../lib/api';
import { downloadText, exportRsvpsCsv } from '../lib/csv';
import { formatDateTime } from '../lib/utils';
import { useEditor } from './EditorContext';
import { Badge } from '../components/ui/Badge';
import { Button, IconButton } from '../components/ui/Button';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { MiniSelect } from '../components/ui/Input';
import { PageHeader } from '../components/ui/Section';

const TONE = { yes: 'success', no: 'danger', maybe: 'accent' } as const;
const LABEL = { yes: 'Coming', no: 'Not coming', maybe: 'Maybe' } as const;

export function RsvpsTab() {
  const { meta, draft } = useEditor();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ['rsvps', meta.id], queryFn: () => api.listRsvps(meta.id), staleTime: 0 });
  const [filter, setFilter] = useState<'all' | RsvpAttending>('all');
  const [del, setDel] = useState<Rsvp | null>(null);
  const names = new Map(draft.events.map((e) => [e.id, e.name]));
  const remove = useMutation({
    mutationFn: (r: Rsvp) => api.deleteRsvp(meta.id, r.id),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['rsvps', meta.id] }); void qc.invalidateQueries({ queryKey: ['guests', meta.id] }); toast.success('Reply deleted'); },
    onError: (e) => toast.error(errorMessage(e)),
  });
  const all = q.data ?? [];
  const rows = all.filter((r) => filter === 'all' || r.attending === filter);
  const people = all.filter((r) => r.attending === 'yes').reduce((n, r) => n + r.guestCount, 0);
  const count = (a: RsvpAttending) => all.filter((r) => r.attending === a).length;

  return (
    <>
      <PageHeader
        title="RSVPs"
        description="Replies from guests, from personal links and the general link."
        action={<Button icon={<Download className="size-4" />} disabled={all.length === 0} onClick={() => downloadText(`rsvps-${meta.slug}.csv`, exportRsvpsCsv(all, draft.events))}>Export CSV</Button>}
      />
      {q.isLoading ? <div className="h-40 animate-pulse rounded-panel bg-line/60" /> : q.isError ? (
        <EmptyState title="Couldn’t load replies" action={<Button onClick={() => void q.refetch()}>Try again</Button>}>{errorMessage(q.error)}</EmptyState>
      ) : all.length === 0 ? (
        <EmptyState icon={<ClipboardCheck className="size-5" />} title="No replies yet">Once guests answer the RSVP on the invitation, they’ll show up here. Send personal links from the Guests tab to see who hasn’t replied.</EmptyState>
      ) : (
        <>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted"><strong className="text-ink">{count('yes')}</strong> coming · <strong className="text-ink">{count('no')}</strong> not coming · <strong className="text-ink">{count('maybe')}</strong> maybe</p>
            <MiniSelect aria-label="Filter by answer" value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)}>
              <option value="all">All answers</option><option value="yes">Coming</option><option value="no">Not coming</option><option value="maybe">Maybe</option>
            </MiniSelect>
          </div>
          <div className="overflow-x-auto rounded-panel border border-line bg-surface">
            <table className="w-full min-w-[820px] text-sm">
              <thead><tr className="border-b border-line bg-wash text-left text-xs text-muted">
                {['Name', 'Invited via', 'Answer', 'People', 'Events', 'Meal', 'Message', 'Updated', ''].map((h) => <th key={h} className="px-3 py-2.5 font-semibold">{h}</th>)}
              </tr></thead>
              <tbody className="divide-y divide-line">
                {rows.map((r) => (
                  <tr key={r.id} className="align-top">
                    <td className="px-3 py-3 font-semibold">{r.name}{r.phone ? <div className="text-xs font-normal text-muted">{r.phone}</div> : null}</td>
                    <td className="px-3 py-3 text-muted">{r.guestName ?? 'General link'}</td>
                    <td className="px-3 py-3"><Badge tone={TONE[r.attending]}>{LABEL[r.attending]}</Badge></td>
                    <td className="px-3 py-3 tabular-nums">{r.attending === 'yes' ? r.guestCount : '—'}</td>
                    <td className="px-3 py-3"><div className="flex max-w-56 flex-wrap gap-1">{r.events.length === 0 ? '—' : r.events.map((e) => <Badge key={e.eventId} tone={e.attending ? 'success' : 'neutral'}>{names.get(e.eventId) ?? 'Event'}{e.attending ? ` · ${e.count}` : ' · no'}</Badge>)}</div></td>
                    <td className="px-3 py-3 capitalize text-muted">{r.meal || '—'}</td>
                    <td className="max-w-56 px-3 py-3 text-muted">{r.message || '—'}</td>
                    <td className="whitespace-nowrap px-3 py-3 text-xs text-muted">{formatDateTime(r.updatedAt)}</td>
                    <td className="px-3 py-3"><IconButton label={`Delete reply from ${r.name}`} className="hover:bg-danger-soft hover:text-danger" onClick={() => setDel(r)}><Trash2 className="size-4" /></IconButton></td>
                  </tr>
                ))}
              </tbody>
              <tfoot><tr className="border-t border-line bg-wash font-semibold"><td className="px-3 py-3" colSpan={3}>Total · {rows.length} {rows.length === 1 ? 'reply' : 'replies'}</td><td className="px-3 py-3 tabular-nums" title="People coming across all replies">{people}</td><td colSpan={5} /></tr></tfoot>
            </table>
          </div>
        </>
      )}
      <ConfirmDialog open={Boolean(del)} onClose={() => setDel(null)} title="Delete this reply?" confirmLabel="Delete reply" onConfirm={() => del && remove.mutateAsync(del)}>
        <p>{del?.name}’s reply will be removed. If they have a personal link, they can reply again.</p>
      </ConfirmDialog>
    </>
  );
}
