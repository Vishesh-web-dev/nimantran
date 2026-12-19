import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { MUSIC_LABELS, MUSIC_PRESETS, type MusicPreset } from '@nimantran/shared';
import { SITE_URL } from '../lib/config';
import { useEditor } from './EditorContext';
import { BMedia, BText } from './bound';
import { Button } from '../components/ui/Button';
import { SelectField, TextField } from '../components/ui/Input';
import { FormSection, Grid2, PageHeader } from '../components/ui/Section';
import { Switch } from '../components/ui/Switch';
import { toast } from 'sonner';

export function MusicTab() {
  const { draft, update } = useEditor();
  const audio = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => () => { audio.current?.pause(); }, []);
  const m = draft.music;

  const toggle = () => {
    if (playing) {
      audio.current?.pause();
      setPlaying(false);
      return;
    }
    audio.current?.pause();
    const a = new Audio(m.custom?.url ?? `${SITE_URL}/music/${m.preset}.mp3`);
    a.onended = () => setPlaying(false);
    a.onerror = () => { setPlaying(false); toast.error('This track couldn’t be played.'); };
    audio.current = a;
    a.play().then(() => setPlaying(true)).catch(() => { setPlaying(false); toast.error('This track couldn’t be played.'); });
  };

  return (
    <>
      <PageHeader title="Music & branding" description="The sound that plays softly while guests explore, and your logo." />
      <FormSection title="Background music">
        <Switch checked={m.enabled} onChange={(v) => update('music.enabled', v)} label="Play music on the invitation" hint="Guests tap once to start it — browsers don’t allow sound before that." />
        {m.enabled ? (
          <>
            <div className="flex flex-wrap items-end gap-3">
              <SelectField label="Built-in track" value={m.preset} onChange={(e) => update('music.preset', e.target.value as MusicPreset)} fieldClassName="min-w-64 flex-1" hint={m.custom ? 'Your own track below is used instead.' : undefined}>
                {MUSIC_PRESETS.map((p) => <option key={p} value={p}>{MUSIC_LABELS[p]}</option>)}
              </SelectField>
              <Button variant="secondary" icon={playing ? <Pause className="size-4" /> : <Play className="size-4" />} onClick={toggle}>{playing ? 'Pause' : 'Listen'}</Button>
            </div>
            <BMedia path="music.custom" label="Your own track (optional)" kind="audio" hint="Upload an MP3 up to 30 MB. It replaces the built-in track." />
            {m.custom ? null : null}
            <BText path="music.title" label="Track name shown to guests" placeholder="Shehnai — Raag Bhairavi" />
          </>
        ) : null}
      </FormSection>
      <FormSection title="Logo & monogram">
        <BMedia path="branding.logo" label="Logo" hint="A transparent PNG or SVG looks best. Shown on the opening screen." />
        <TextField label="Monogram" value={draft.branding.monogram} onChange={(e) => update('branding.monogram', e.target.value)} maxLength={12} placeholder="A & D" hint="Two letters for the seal and monogram." />
      </FormSection>
      <FormSection title="When the link is shared" description="Shown when the link is shared on WhatsApp.">
        <Grid2>
          <BText path="seo.title" label="Title" placeholder="Aarav & Diya are getting married" />
          <BText path="seo.description" label="Description" placeholder="Join us for the celebrations in Jodhpur" />
        </Grid2>
        <BMedia path="seo.image" label="Preview picture" wide hint="Ideally landscape, at least 1200×630 pixels." />
      </FormSection>
    </>
  );
}
