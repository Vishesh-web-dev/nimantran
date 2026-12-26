import { directionsUrl, formatLongDate, formatTimeRange, mapEmbedUrl, type InvitationEvent, type Lang } from '@nimantran/shared';
import { useState } from 'react';
import { useExperience, type SectionProps } from '../experience/context';
import { Img } from '../lib/media';
import { EventGlyph, InfoGlyph } from '../ornaments/icons';
import { CalendarButton, DEFAULT_TITLES, Section, SectionHead } from './kit';

export function eventWhen(e: InvitationEvent, lang: Lang): string {
  const time = formatTimeRange(e.startTime, e.endTime, lang);
  // An empty date formats as "to be announced" in the right language.
  return [formatLongDate(e.date, lang), time].filter(Boolean).join(' · ');
}

/** Small label for invite-only events: "Just for you" to the guest, "Invite only" in the editor. */
export function PrivateTag({ event }: { event: InvitationEvent }) {
  const { t, mode, guest } = useExperience();
  if (event.visibility !== 'private') return null;
  if (mode === 'preview') return <span className="chip ev-private">{t('Invite only')}</span>;
  if (guest) return <span className="chip ev-private">{t('Just for you')}</span>;
  return null;
}

export function EventActions({ event }: { event: InvitationEvent }) {
  const { t } = useExperience();
  const hasPlace = Boolean(event.address || event.venueName || event.mapUrl);
  return (
    <div className="ev-actions btn-row">
      {hasPlace && (
        <a className="btn btn-sm" href={directionsUrl(event)} target="_blank" rel="noreferrer">
          <InfoGlyph icon="map" />
          {t('Directions')}
        </a>
      )}
      <CalendarButton event={event} />
    </div>
  );
}

export function EventCard({ event }: { event: InvitationEvent }) {
  const { lang } = useExperience();
  return (
    <article className="ev" data-reveal="rise">
      <PrivateTag event={event} />
      {event.image?.url && (
        <div className="ev-media">
          <Img media={event.image} alt={event.name} />
        </div>
      )}
      <div className="ev-body">
        <div className="ev-top">
          <span className="ev-icon">
            <EventGlyph icon={event.icon} />
          </span>
          <div>
            <h3 className="ev-name">{event.name}</h3>
            <p className="ev-when">{eventWhen(event, lang)}</p>
          </div>
        </div>
        <div className="ev-meta">
          {(event.venueName || event.address) && (
            <p className="ev-meta-row">
              <InfoGlyph icon="map" />
              <span>
                {event.venueName}
                {event.venueName && event.address ? <br /> : null}
                {event.address && <span className="muted">{event.address}</span>}
              </span>
            </p>
          )}
          {event.dressCode && (
            <p className="ev-meta-row">
              <InfoGlyph icon="dress" />
              <span>{event.dressCode}</span>
            </p>
          )}
        </div>
        {event.description && <p className="ev-desc">{event.description}</p>}
        <EventActions event={event} />
      </div>
    </article>
  );
}

export function Events({ tone }: SectionProps) {
  const { t, events } = useExperience();
  return (
    <Section id="events" tone={tone}>
      <SectionHead title={t(DEFAULT_TITLES.events)} />
      <div className="ev-list">
        {events.map((e) => (
          <EventCard key={e.id} event={e} />
        ))}
      </div>
    </Section>
  );
}

export function venueEvent(events: InvitationEvent[], id: string): InvitationEvent | undefined {
  return (id && events.find((e) => e.id === id && (e.address || e.venueName))) || events.find((e) => e.address) || events.find((e) => e.venueName);
}

/** Google Maps embed. On touch screens a light shield stops the map from hijacking page scrolls until tapped. */
export function MapEmbed({ event }: { event: InvitationEvent }) {
  const { t } = useExperience();
  const [active, setActive] = useState(false);
  return (
    <div className="venue-map">
      <iframe title={t('Map of {place}', { place: event.venueName || event.address })} src={mapEmbedUrl(event)} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
      {!active && (
        <button type="button" className="map-shield" onClick={() => setActive(true)}>
          <span className="chip">{t('Tap to move the map')}</span>
        </button>
      )}
    </div>
  );
}

export function Venue({ tone }: SectionProps) {
  const { t, content, events } = useExperience();
  const event = venueEvent(events, content.venue.eventId);
  if (!event) return null;
  return (
    <Section id="venue" tone={tone}>
      <SectionHead title={content.venue.title || t(DEFAULT_TITLES.venue)} />
      <div className="venue-grid">
        <div data-reveal="clip-up">
          <MapEmbed event={event} />
        </div>
        <div className="venue-info" data-reveal="rise">
          <h3 className="venue-name">{event.venueName || event.name}</h3>
          {event.address && <p className="venue-addr">{event.address}</p>}
          {content.venue.note && <p className="venue-note">{content.venue.note}</p>}
          <div className="btn-row">
            <a className="btn" href={directionsUrl(event)} target="_blank" rel="noreferrer">
              <InfoGlyph icon="map" />
              {t('Get directions')}
            </a>
          </div>
        </div>
      </div>
    </Section>
  );
}
