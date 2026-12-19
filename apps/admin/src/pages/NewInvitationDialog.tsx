import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { slugify, type ThemeId } from '@nimantran/shared';
import { api, errorMessage } from '../lib/api';
import { SITE_URL } from '../lib/config';
import { Button } from '../components/ui/Button';
import { Dialog } from '../components/ui/Dialog';
import { TextField } from '../components/ui/Input';
import { Checkbox } from '../components/ui/Switch';
import { ThemePicker } from '../components/ThemePicker';

export function NewInvitationDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const nav = useNavigate();
  const qc = useQueryClient();
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [theme, setTheme] = useState<ThemeId>('haveli');
  const [sample, setSample] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const create = useMutation({
    mutationFn: () => api.createInvitation({ title: title.trim(), slug, theme, withSampleContent: sample }),
    onSuccess: (d) => {
      void qc.invalidateQueries({ queryKey: ['invitations'] });
      onClose();
      nav(`/invitations/${d.id}/overview`);
    },
    onError: (e) => setError(errorMessage(e)),
  });

  const onTitle = (v: string) => {
    setTitle(v);
    if (!slugTouched) setSlug(slugify(v));
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      size="xl"
      title="New invitation"
      description="Pick a look now. You can change the template any time."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="accent" loading={create.isPending} disabled={!title.trim() || !slug} onClick={() => { setError(null); create.mutate(); }}>
            Create invitation
          </Button>
        </>
      }
    >
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Invitation name" placeholder="Aarav & Diya’s wedding" value={title} onChange={(e) => onTitle(e.target.value)} data-autofocus maxLength={120} hint="Only you see this name." />
          <TextField
            label="Web address"
            value={slug}
            onChange={(e) => { setSlugTouched(true); setSlug(slugify(e.target.value)); }}
            hint={<span className="break-all">Guests will open {SITE_URL}/<strong>{slug || 'your-address'}</strong></span>}
            error={error}
          />
        </div>
        <div>
          <h3 className="mb-3 font-display text-xl">Choose a template</h3>
          <ThemePicker value={theme} onChange={setTheme} />
        </div>
        <Checkbox checked={sample} onChange={setSample} label="Start with sample content" hint="Fills in example names, events and photos so you can see the template at its best. Replace them as you go." />
      </div>
    </Dialog>
  );
}
