import { Plus, CalendarPlus } from 'lucide-react';
import { EVENT_ICONS, formatShortDate, newEventId, type InvitationEvent } from '@nimantran/shared';
import { EVENT_ICON_LABELS } from '../lib/labels';
import { moveItem } from '../lib/utils';
import { useEditor } from './EditorContext';
import { BArea, BMedia, BSelect, BText } from './bound';
import { ListItem } from './ListItem';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { FormSection, Grid2, PageHeader } from '../components/ui/Section';
import { SelectField } from '../components/ui/Input';
import { useState } from 'react';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';

export function EventsTab() {
  const { draft, update } = useEditor();
  const events = draft.events;
  const [del, setDel] = useState<number | null>(null);
  const setEvents = (next: InvitationEvent[]) => update('events', next);
  const add = () =>
    setEvents([
      ...events,
      { id: newEventId(), name: 'New event', icon: 'other', date: '', startTime: '', endTime: '', venueName: '', address: '', mapUrl: '', dressCode: '', description: '', image: null, visibility: 'public' },
    ]);
  const dup = (i: number) => {
    const e = events[i]!;
    const copy = { ...e, id: newEventId(), name: `${e.name} (copy)` };
    setEvents([...events.slice(0, i + 1), copy, ...events.slice(i + 1)]);
  };
  const withAddr = events.filter((e) => e.address || e.venueName);

  return (
    <>
      <PageHeader
        title="Events"
        description="Every function your guests are invited to. Guests see them in the order below."
        action={<Button variant="accent" icon={<Plus className="size-4" />} onClick={add}>Add event</Button>}
      />
      {events.length === 0 ? (
        <EmptyState icon={<CalendarPlus className="size-5" />} title="No events yet" action={<Button variant="accent" onClick={add}>Add your first event</Button>}>
          Add the haldi, sangeet, wedding and anything else. Each gets its own date, venue and map link.
        </EmptyState>
      ) : (
        <div className="space-y-4">
          {events.map((ev, i) => {
            const p = `events.${i}`;
            return (
              <ListItem
                key={ev.id}
                title={`${ev.name || 'Untitled event'}${ev.date ? ` · ${formatShortDate(ev.date)}` : ''}`}
                index={i}
                count={events.length}
                onMove={(to) => setEvents(moveItem(events, i, to))}
                onDuplicate={() => dup(i)}
                onRemove={() => setDel(i)}
              >
                <Grid2>
                  <BText path={`${p}.name`} label="Event name" />
                  <BSelect path={`${p}.icon`} label="Icon" options={EVENT_ICONS.map((k) => ({ value: k, label: EVENT_ICON_LABELS[k] }))} />
                </Grid2>
                <div className="grid gap-4 sm:grid-cols-3">
                  <BText path={`${p}.date`} label="Date" type="date" />
                  <BText path={`${p}.startTime`} label="Starts at" type="time" />
                  <BText path={`${p}.endTime`} label="Ends at" type="time" />
                </div>
                <BText path={`${p}.venueName`} label="Venue name" placeholder="Raas Haveli" />
                <BArea path={`${p}.address`} label="Address" rows={2} hint="Used for the map and directions." />
                <BText path={`${p}.mapUrl`} label="Google Maps link (optional)" placeholder="https://maps.app.goo.gl/…" hint="Paste the share link from Google Maps. If you leave it empty we search for the address." />
                <BText path={`${p}.dressCode`} label="Dress code" placeholder="Shades of yellow" />
                <BArea path={`${p}.description`} label="Description" rows={2} />
                <BMedia path={`${p}.image`} label="Picture for this event" wide />
                <BSelect
                  path={`${p}.visibility`}
                  label="Who sees this event?"
                  options={[{ value: 'public', label: 'Everyone with the link' }, { value: 'private', label: 'Only guests I choose' }]}
                  hint={ev.visibility === 'private' ? 'Hidden on the general link. It appears only on personal links of guests you assign to it in the Guests tab.' : 'Shown to every guest, including people who open the general link.'}
                />
              </ListItem>
            );
          })}
          <Button variant="secondary" icon={<Plus className="size-4" />} onClick={add}>Add another event</Button>
        </div>
      )}
      <FormSection title="Map" description="The big Google map on the invitation." className="mt-10">
        <SelectField label="Which venue does the map show?" value={draft.venue.eventId} onChange={(e) => update('venue.eventId', e.target.value)} hint={withAddr.length === 0 ? 'Add an address to an event first.' : 'On automatic, the first event with an address is used.'}>
          <option value="">Automatic</option>
          {events.map((e) => <option key={e.id} value={e.id}>{e.name}{e.venueName ? ` — ${e.venueName}` : ''}</option>)}
        </SelectField>
        <BText path="venue.title" label="Map heading" placeholder="Find your way" />
        <BArea path="venue.note" label="Note under the map" rows={2} placeholder="Parking is available at the north gate." />
      </FormSection>
      <FormSection title="Countdown" description="The ticking clock to your big day.">
        <SelectField label="Count down to" value={draft.countdown.eventId} onChange={(e) => update('countdown.eventId', e.target.value)} hint="On automatic we use the wedding ceremony, or the first dated event.">
          <option value="">Automatic</option>
          {events.map((e) => <option key={e.id} value={e.id}>{e.name}{e.date ? ` · ${formatShortDate(e.date)}` : ''}</option>)}
        </SelectField>
        <BText path="countdown.title" label="Countdown heading" placeholder="Until we say “I do”" />
      </FormSection>
      <ConfirmDialog open={del !== null} onClose={() => setDel(null)} title="Delete this event?" confirmLabel="Delete event" onConfirm={() => { if (del !== null) setEvents(events.filter((_, i) => i !== del)); }}>
        <p>“{del !== null ? events[del]?.name : ''}” will be removed from the invitation. Guests assigned to it will just no longer see it.</p>
      </ConfirmDialog>
    </>
  );
}
