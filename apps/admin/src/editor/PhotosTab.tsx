import { useState } from 'react';
import { ImagePlus, Plus, Trash2, ArrowLeft, ArrowRight } from 'lucide-react';
import { moveItem } from '../lib/utils';
import { useEditor } from './EditorContext';
import { BArea, BMedia, BText } from './bound';
import { ListItem } from './ListItem';
import { MediaLibraryDialog } from '../components/MediaLibrary';
import { Button, IconButton } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { FormSection, PageHeader } from '../components/ui/Section';
import { TextField } from '../components/ui/Input';

export function PhotosTab() {
  const { draft, update, meta } = useEditor();
  const [picking, setPicking] = useState(false);
  const items = draft.gallery.items;
  const story = draft.story.items;
  return (
    <>
      <PageHeader title="Photos & story" description="Your gallery and the timeline of how you two came together." />
      <FormSection title="Photo gallery" action={<Button variant="accent" icon={<ImagePlus className="size-4" />} onClick={() => setPicking(true)}>Add photos</Button>}>
        <BText path="gallery.title" label="Heading" placeholder="Moments" />
        <BText path="gallery.subtitle" label="Line under the heading" />
        {items.length === 0 ? (
          <EmptyState icon={<ImagePlus className="size-5" />} title="No photos yet" action={<Button variant="accent" onClick={() => setPicking(true)}>Add photos</Button>}>
            Pick several at once from your library, or upload new ones. The first photo is shown largest.
          </EmptyState>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {items.map((it, i) => (
              <li key={`${it.media.url}-${i}`} className="overflow-hidden rounded-panel border border-line bg-surface">
                <img src={it.media.url} alt={it.media.alt ?? ''} className="h-40 w-full object-cover" loading="lazy" />
                <div className="space-y-2 p-3">
                  <TextField label="Caption" value={it.caption} onChange={(e) => update(`gallery.items.${i}.caption`, e.target.value)} maxLength={200} />
                  <div className="flex items-center justify-end gap-1">
                    <IconButton label="Move earlier" disabled={i === 0} onClick={() => update('gallery.items', moveItem(items, i, i - 1))}><ArrowLeft className="size-4" /></IconButton>
                    <IconButton label="Move later" disabled={i === items.length - 1} onClick={() => update('gallery.items', moveItem(items, i, i + 1))}><ArrowRight className="size-4" /></IconButton>
                    <IconButton label="Remove photo" className="hover:bg-danger-soft hover:text-danger" onClick={() => update('gallery.items', items.filter((_, j) => j !== i))}><Trash2 className="size-4" /></IconButton>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </FormSection>
      <FormSection title="Our story" action={<Button variant="secondary" icon={<Plus className="size-4" />} disabled={story.length >= 12} onClick={() => update('story.items', [...story, { date: '', title: '', text: '', image: null }])}>Add moment</Button>}>
        <BText path="story.title" label="Heading" placeholder="How it all began" />
        {story.length === 0 ? (
          <EmptyState title="No story yet">Add the day you met, the first trip, the proposal — a few moments is plenty.</EmptyState>
        ) : (
          story.map((s, i) => (
            <ListItem key={i} title={s.title || `Moment ${i + 1}`} index={i} count={story.length} onMove={(to) => update('story.items', moveItem(story, i, to))} onRemove={() => update('story.items', story.filter((_, j) => j !== i))}>
              <BText path={`story.items.${i}.date`} label="When" placeholder="Summer 2019" />
              <BText path={`story.items.${i}.title`} label="Title" placeholder="We met at a friend’s wedding" />
              <BArea path={`story.items.${i}.text`} label="What happened" rows={3} />
              <BMedia path={`story.items.${i}.image`} label="Photo (optional)" />
            </ListItem>
          ))
        )}
      </FormSection>
      <MediaLibraryDialog
        open={picking}
        onClose={() => setPicking(false)}
        invitationId={meta.id}
        kinds={['image']}
        multiple
        title="Add photos to the gallery"
        onPick={(refs) => update('gallery.items', [...items, ...refs.map((media) => ({ media, caption: '' }))].slice(0, 40))}
      />
    </>
  );
}
