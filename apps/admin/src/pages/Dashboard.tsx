import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { CalendarDays, Copy, Eye, ExternalLink, ImageOff, Plus, Trash2, Users, CheckCheck, Mailbox } from 'lucide-react';
import { THEMES, formatLongDate, type InvitationSummary } from '@nimantran/shared';
import { api, errorMessage } from '../lib/api';
import { SITE_URL } from '../lib/config';
import { num } from '../lib/utils';
import { AppHeader } from '../components/AppHeader';
import { Swatches } from '../components/ThemeCard';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { PageHeader } from '../components/ui/Section';
import { NewInvitationDialog } from './NewInvitationDialog';

function StatusBadge({ inv }: { inv: InvitationSummary }) {
  if (inv.status === 'draft') return <Badge>Draft</Badge>;
  if (inv.hasUnpublishedChanges) return <Badge tone="accent">Unpublished changes</Badge>;
  return <Badge tone="success">Published</Badge>;
}

function Stat({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <div className="flex items-center gap-2" title={label}>
      <span className="text-muted" aria-hidden>{icon}</span>
      <div className="leading-tight">
        <div className="text-[15px] font-semibold tabular-nums">{value}</div>
        <div className="text-[11.5px] text-muted">{label}</div>
      </div>
    </div>
  );
}

export function DashboardPage() {
  const nav = useNavigate();
  const qc = useQueryClient();
  const list = useQuery({ queryKey: ['invitations'], queryFn: api.listInvitations });
  const [creating, setCreating] = useState(false);
  const [toDelete, setToDelete] = useState<InvitationSummary | null>(null);

  const dup = useMutation({
    mutationFn: (id: string) => api.duplicate(id),
    onSuccess: (d) => {
      void qc.invalidateQueries({ queryKey: ['invitations'] });
      toast.success('Copy created');
      nav(`/invitations/${d.id}/overview`);
    },
    onError: (e) => toast.error(errorMessage(e)),
  });
  const del = useMutation({
    mutationFn: (id: string) => api.deleteInvitation(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['invitations'] });
      toast.success('Invitation deleted');
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <PageHeader
          title="Your invitations"
          description="Each invitation is its own website with a personal look, guest list and replies."
          action={<Button variant="accent" size="lg" icon={<Plus className="size-4" />} onClick={() => setCreating(true)}>New invitation</Button>}
        />

        {list.isLoading ? (
          <div className="space-y-3">
            {[0, 1, 2].map((i) => <div key={i} className="h-36 animate-pulse rounded-panel bg-line/60" />)}
          </div>
        ) : list.isError ? (
          <EmptyState title="We couldn’t load your invitations" action={<Button onClick={() => void list.refetch()}>Try again</Button>}>
            {errorMessage(list.error)}
          </EmptyState>
        ) : list.data && list.data.length === 0 ? (
          <EmptyState icon={<Mailbox className="size-5" />} title="Create your first invitation" action={<Button variant="accent" onClick={() => setCreating(true)}>New invitation</Button>}>
            Choose one of five templates, add your names and events, then share one link with everyone — or a personal link for each guest.
          </EmptyState>
        ) : (
          <ul className="divide-y divide-line overflow-hidden rounded-panel border border-line bg-surface">
            {list.data?.map((inv) => {
              const theme = THEMES[inv.theme];
              return (
                <li key={inv.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:p-5">
                  <Link to={`/invitations/${inv.id}/overview`} className="relative block h-40 w-full shrink-0 overflow-hidden rounded-xl bg-wash sm:h-32 sm:w-44" aria-label={`Open ${inv.title}`}>
                    {inv.coverUrl ? (
                      <img src={inv.coverUrl} alt="" className="size-full object-cover" loading="lazy" />
                    ) : (
                      <div className="grid size-full place-items-center" style={{ background: theme.swatches[0] }}>
                        <ImageOff className="size-6 text-white/50" aria-hidden />
                      </div>
                    )}
                  </Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link to={`/invitations/${inv.id}/overview`} className="font-display text-2xl leading-tight hover:text-accent-deep">{inv.title}</Link>
                      <StatusBadge inv={inv} />
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
                      <span className="flex items-center gap-1.5"><CalendarDays className="size-4" aria-hidden />{inv.mainDate ? formatLongDate(inv.mainDate) : 'Date not set yet'}</span>
                      <span className="flex items-center gap-2"><Swatches colors={theme.swatches} size="sm" />{theme.name}</span>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3">
                      <Stat icon={<Eye className="size-4" />} value={num(inv.stats.views)} label="views" />
                      <Stat icon={<Users className="size-4" />} value={`${num(inv.stats.opened)} / ${num(inv.stats.guests)}`} label="guests opened" />
                      <Stat icon={<CheckCheck className="size-4" />} value={num(inv.stats.rsvpYes)} label="said yes" />
                      <Stat icon={<Users className="size-4" />} value={num(inv.stats.headcount)} label="people coming" />
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-row flex-wrap items-start gap-1.5 sm:w-36 sm:flex-col">
                    <Button size="sm" variant="primary" className="sm:w-full" onClick={() => nav(`/invitations/${inv.id}/overview`)}>Open</Button>
                    {inv.status === 'published' ? (
                      <a href={`${SITE_URL}/${inv.slug}`} target="_blank" rel="noreferrer" className="inline-flex h-8 items-center justify-center gap-1.5 rounded-control border border-line bg-surface px-3 text-[13px] font-semibold hover:bg-wash sm:w-full">
                        <ExternalLink className="size-3.5" aria-hidden /> View live
                      </a>
                    ) : null}
                    <Button size="sm" className="sm:w-full" icon={<Copy className="size-3.5" />} loading={dup.isPending && dup.variables === inv.id} onClick={() => dup.mutate(inv.id)}>Duplicate</Button>
                    <Button size="sm" variant="danger" className="sm:w-full" icon={<Trash2 className="size-3.5" />} onClick={() => setToDelete(inv)}>Delete</Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </main>
      <NewInvitationDialog open={creating} onClose={() => setCreating(false)} />
      <ConfirmDialog
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        title={`Delete “${toDelete?.title ?? ''}”?`}
        confirmLabel="Delete invitation"
        onConfirm={() => toDelete && del.mutateAsync(toDelete.id)}
      >
        <p>This removes the invitation, its guest list, RSVPs and wishes. Links you already shared will stop working. This can’t be undone.</p>
      </ConfirmDialog>
    </>
  );
}
