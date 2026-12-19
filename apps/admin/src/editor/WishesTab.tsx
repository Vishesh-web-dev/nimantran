import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Eye, EyeOff, MessageSquareHeart, Trash2 } from 'lucide-react';
import type { Wish } from '@nimantran/shared';
import { api, errorMessage } from '../lib/api';
import { formatRelative } from '../lib/utils';
import { useEditor } from './EditorContext';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { PageHeader } from '../components/ui/Section';

export function WishesTab() {
  const { meta } = useEditor();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ['wishes', meta.id], queryFn: () => api.listWishes(meta.id), staleTime: 0 });
  const [del, setDel] = useState<Wish | null>(null);
  const refresh = () => qc.invalidateQueries({ queryKey: ['wishes', meta.id] });
  const toggle = useMutation({
    mutationFn: (w: Wish) => api.setWishApproved(meta.id, w.id, !w.approved),
    onSuccess: refresh,
    onError: (e) => toast.error(errorMessage(e)),
  });
  const remove = useMutation({
    mutationFn: (w: Wish) => api.deleteWish(meta.id, w.id),
    onSuccess: () => { void refresh(); toast.success('Wish deleted'); },
    onError: (e) => toast.error(errorMessage(e)),
  });
  const wishes = q.data ?? [];
  return (
    <>
      <PageHeader title="Wishes" description="Blessings guests leave on the invitation. Hide any you’d rather not show; hidden wishes stay here." />
      {q.isLoading ? <div className="h-40 animate-pulse rounded-panel bg-line/60" /> : q.isError ? (
        <EmptyState title="Couldn’t load wishes" action={<Button onClick={() => void q.refetch()}>Try again</Button>}>{errorMessage(q.error)}</EmptyState>
      ) : wishes.length === 0 ? (
        <EmptyState icon={<MessageSquareHeart className="size-5" />} title="No wishes yet">When guests leave a blessing on the invitation, it will appear here and on the page.</EmptyState>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-panel border border-line bg-surface">
          {wishes.map((w) => (
            <li key={w.id} className="flex flex-wrap items-start gap-4 p-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold">{w.name}</span>
                  <span className="text-xs text-muted">{formatRelative(w.createdAt)}</span>
                  {!w.approved ? <Badge>Hidden</Badge> : null}
                </div>
                <p className={`mt-1 whitespace-pre-wrap text-sm leading-relaxed ${w.approved ? '' : 'text-muted'}`}>{w.message}</p>
              </div>
              <div className="flex gap-1.5">
                <Button size="sm" icon={w.approved ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />} onClick={() => toggle.mutate(w)}>{w.approved ? 'Hide' : 'Show'}</Button>
                <Button size="sm" variant="danger" icon={<Trash2 className="size-3.5" />} onClick={() => setDel(w)}>Delete</Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <ConfirmDialog open={Boolean(del)} onClose={() => setDel(null)} title="Delete this wish?" confirmLabel="Delete wish" onConfirm={() => del && remove.mutateAsync(del)}>
        <p>Consider hiding it instead — hidden wishes stay in your list but guests can’t see them.</p>
      </ConfirmDialog>
    </>
  );
}
