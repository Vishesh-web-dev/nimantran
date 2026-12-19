import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { slugify } from '@nimantran/shared';
import { api, errorMessage } from '../lib/api';
import { SITE_URL } from '../lib/config';
import { useEditor } from './EditorContext';
import { Button } from '../components/ui/Button';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { TextField } from '../components/ui/Input';
import { FormSection, PageHeader } from '../components/ui/Section';

export function SettingsTab() {
  const { meta, applyDetail, flush } = useEditor();
  const nav = useNavigate();
  const qc = useQueryClient();
  const [title, setTitle] = useState(meta.title);
  const [slug, setSlug] = useState(meta.slug);
  const [busy, setBusy] = useState<string | null>(null);
  const [slugErr, setSlugErr] = useState<string | null>(null);
  const [confirmDel, setConfirmDel] = useState(false);
  const [confirmSlug, setConfirmSlug] = useState(false);

  const run = async (name: string, fn: () => Promise<void>) => {
    setBusy(name);
    try { await fn(); } catch (e) { toast.error(errorMessage(e)); throw e; } finally { setBusy(null); }
  };
  const saveName = () => run('title', async () => {
    applyDetail(await api.updateInvitation(meta.id, { title: title.trim() }));
    toast.success('Name saved');
  }).catch(() => {});
  const saveSlug = async () => {
    setSlugErr(null);
    try {
      await run('slug', async () => {
        applyDetail(await api.updateInvitation(meta.id, { slug }));
        toast.success('Web address changed');
      });
    } catch (e) { setSlugErr(errorMessage(e)); }
  };
  const published = meta.status === 'published';

  return (
    <>
      <PageHeader title="Settings" />
      <FormSection title="Name">
        <div className="flex flex-wrap items-end gap-3">
          <TextField label="Invitation name" hint="Only you see this." value={title} onChange={(e) => setTitle(e.target.value)} fieldClassName="min-w-64 flex-1" maxLength={120} />
          <Button variant="primary" loading={busy === 'title'} disabled={!title.trim() || title.trim() === meta.title} onClick={saveName}>Save name</Button>
        </div>
      </FormSection>
      <FormSection title="Web address">
        <div className="flex flex-wrap items-end gap-3">
          <TextField label="Address" value={slug} onChange={(e) => { setSlug(slugify(e.target.value)); setSlugErr(null); }} fieldClassName="min-w-64 flex-1" error={slugErr}
            hint={<span className="break-all">{SITE_URL}/<strong>{slug || 'your-address'}</strong></span>} />
          <Button variant="primary" loading={busy === 'slug'} disabled={!slug || slug === meta.slug} onClick={() => (published ? setConfirmSlug(true) : void saveSlug())}>Change address</Button>
        </div>
        {published ? <p className="text-sm text-accent-deep">This invitation is published. Changing the address stops every link you already shared from working.</p> : null}
      </FormSection>
      <FormSection title="Publishing">
        <p className="text-sm text-muted">{published ? 'Guests can open this invitation right now.' : 'This invitation is a draft. Guests can’t open it yet.'}</p>
        {published ? (
          <Button loading={busy === 'unpublish'} onClick={() => run('unpublish', async () => { applyDetail(await api.unpublish(meta.id)); toast.success('Unpublished. The link no longer opens.'); }).catch(() => {})}>Unpublish</Button>
        ) : null}
      </FormSection>
      <FormSection title="Duplicate">
        <p className="text-sm text-muted">Make a copy with the same content, guest-free. Useful for a reception or a second city.</p>
        <Button loading={busy === 'dup'} onClick={() => run('dup', async () => {
          await flush();
          const d = await api.duplicate(meta.id);
          void qc.invalidateQueries({ queryKey: ['invitations'] });
          toast.success('Copy created');
          nav(`/invitations/${d.id}/overview`);
        }).catch(() => {})}>Duplicate invitation</Button>
      </FormSection>
      <FormSection title="Delete">
        <p className="text-sm text-muted">Removes the invitation with its guests, replies and wishes. This can’t be undone.</p>
        <Button variant="danger" onClick={() => setConfirmDel(true)}>Delete invitation…</Button>
      </FormSection>
      <ConfirmDialog open={confirmSlug} onClose={() => setConfirmSlug(false)} title="Change the web address?" confirmLabel="Change address" destructive={false} onConfirm={saveSlug}>
        <p>Links you already shared (<code>{meta.slug}</code>) and personal guest links will stop working. You’ll need to send the new links.</p>
      </ConfirmDialog>
      <ConfirmDialog open={confirmDel} onClose={() => setConfirmDel(false)} title="Delete this invitation?" confirmLabel="Delete forever" typeToConfirm={meta.slug}
        onConfirm={async () => {
          try { await api.deleteInvitation(meta.id); } catch (e) { toast.error(errorMessage(e)); throw e; }
          void qc.invalidateQueries({ queryKey: ['invitations'] });
          toast.success('Invitation deleted');
          nav('/', { replace: true });
        }}>
        <p>All guests, replies and wishes go with it.</p>
      </ConfirmDialog>
    </>
  );
}
