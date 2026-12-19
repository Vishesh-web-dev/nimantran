import { Plus } from 'lucide-react';
import { INFO_ICONS } from '@nimantran/shared';
import { INFO_ICON_LABELS } from '../lib/labels';
import { moveItem } from '../lib/utils';
import { useEditor } from './EditorContext';
import { BArea, BSelect, BSwitch, BText } from './bound';
import { ListItem } from './ListItem';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { FormSection, Grid2, PageHeader } from '../components/ui/Section';
import { TextField } from '../components/ui/Input';

export function DetailsTab() {
  const { draft, update } = useEditor();
  const info = draft.info.items;
  const contacts = draft.contacts;
  return (
    <>
      <PageHeader title="Details" description="Practical information, who to call, and how guests reply." />
      <FormSection title="Good to know" action={<Button variant="secondary" icon={<Plus className="size-4" />} disabled={info.length >= 12} onClick={() => update('info.items', [...info, { icon: 'info', title: '', text: '', link: '' }])}>Add tip</Button>}>
        <BText path="info.title" label="Heading" placeholder="Good to know" />
        {info.length === 0 ? <EmptyState title="No tips yet">Parking, weather, where to stay, dress hints — anything that saves guests a phone call.</EmptyState> : null}
        {info.map((it, i) => (
          <ListItem key={i} title={it.title || 'New tip'} index={i} count={info.length} onMove={(to) => update('info.items', moveItem(info, i, to))} onRemove={() => update('info.items', info.filter((_, j) => j !== i))}>
            <Grid2>
              <BSelect path={`info.items.${i}.icon`} label="Icon" options={INFO_ICONS.map((k) => ({ value: k, label: INFO_ICON_LABELS[k] }))} />
              <BText path={`info.items.${i}.title`} label="Title" />
            </Grid2>
            <BArea path={`info.items.${i}.text`} label="Text" rows={2} />
            <BText path={`info.items.${i}.link`} label="Link (optional)" placeholder="https://…" />
          </ListItem>
        ))}
      </FormSection>
      <FormSection title="Contacts" description="Guests can tap to call." action={<Button variant="secondary" icon={<Plus className="size-4" />} disabled={contacts.length >= 8} onClick={() => update('contacts', [...contacts, { name: '', role: '', phone: '' }])}>Add contact</Button>}>
        {contacts.length === 0 ? <p className="text-sm text-muted">No contacts yet. Add someone guests can call for directions or help.</p> : null}
        {contacts.map((c, i) => (
          <div key={i} className="flex flex-wrap items-end gap-3">
            <TextField label="Name" value={c.name} onChange={(e) => update(`contacts.${i}.name`, e.target.value)} fieldClassName="min-w-36 flex-1" />
            <TextField label="Role" placeholder="Brother of the groom" value={c.role} onChange={(e) => update(`contacts.${i}.role`, e.target.value)} fieldClassName="min-w-36 flex-1" />
            <TextField label="Phone" type="tel" value={c.phone} onChange={(e) => update(`contacts.${i}.phone`, e.target.value)} fieldClassName="min-w-36 flex-1" />
            <Button variant="danger" onClick={() => update('contacts', contacts.filter((_, j) => j !== i))}>Remove</Button>
          </div>
        ))}
      </FormSection>
      <FormSection title="RSVP">
        <BText path="rsvp.title" label="Heading" placeholder="Will you join us?" />
        <BArea path="rsvp.note" label="Note above the form" rows={2} />
        <Grid2>
          <BText path="rsvp.deadline" label="Reply by" type="date" hint="The form closes after this date. Leave empty to keep it open." />
          <div>
            <TextField label="Most people on the general link" type="number" min={1} max={50} value={draft.rsvp.maxGuests} onChange={(e) => update('rsvp.maxGuests', Math.min(50, Math.max(1, Math.round(Number(e.target.value) || 1))))} hint="Guests with a personal link use the limit you set for them." />
          </div>
        </Grid2>
        <BText path="rsvp.whatsapp" label="WhatsApp number (optional)" type="tel" hint="Shown as another way to reply." />
        <BSwitch path="rsvp.askMeal" label="Ask for meal preference" hint="Veg, Jain, non-veg or vegan." />
      </FormSection>
      <FormSection title="Wishes">
        <BText path="wishes.title" label="Heading" placeholder="Leave us a blessing" />
        <BText path="wishes.note" label="Note" />
      </FormSection>
      <FormSection title="Closing message">
        <BArea path="footer.message" label="Thank-you message" rows={2} />
        <BText path="footer.signoff" label="Sign-off" placeholder="With love, the Kapoor & Mittal families" />
        <BText path="footer.hashtag" label="Wedding hashtag" placeholder="#AaravWedsDiya" />
      </FormSection>
    </>
  );
}
