import { dateParts, formatTimeRange } from '@nimantran/shared';
import { useExperience, type SectionProps } from '../../experience/context';
import { Img } from '../../lib/media';
import { EventGlyph, InfoGlyph } from '../../ornaments/icons';
import { eventWhen, EventActions, PrivateTag } from '../../sections/Events';
import { DEFAULT_TITLES, Section, SectionHead } from '../../sections/kit';

/** Events as an editorial schedule: big date numerals, hairline rules, columns on wide screens. */
export function GulaabEvents({ tone }: SectionProps) {
  const { t, lang, events, content } = useExperience();
  return (
    <Section id="events" tone={tone} className="gl-sched-sec">
      <SectionHead title={t(DEFAULT_TITLES.events)} sub={content.kind === 'general' ? '' : undefined} />
      <ol className="gl-sched">
        {events.map((e) => {
          const p = e.date ? dateParts(e.date, lang) : null;
          const time = formatTimeRange(e.startTime, e.endTime, lang);
          return (
            <li className="gl-ev" key={e.id} data-reveal="rise">
              <div className="gl-ev-date">
                {p ? (
                  <>
                    <span className="gl-ev-day" aria-hidden>{p.day}</span>
                    <span className="gl-ev-mo" aria-hidden>
                      {p.month}
                      <small>{p.weekday}</small>
                    </span>
                  </>
                ) : (
                  <span className="gl-ev-day gl-ev-icon-big" aria-hidden>
                    <EventGlyph icon={e.icon} />
                  </span>
                )}
                {time && <span className="gl-ev-time">{time}</span>}
              </div>
              <div className="gl-ev-main">
                <div className="gl-ev-head">
                  <span className="gl-ev-icon" aria-hidden>
                    <EventGlyph icon={e.icon} />
                  </span>
                  <h3 className="gl-ev-name">{e.name}</h3>
                  <PrivateTag event={e} />
                </div>
                <p className="gl-ev-when">{eventWhen(e, lang)}</p>
                {e.description && <p className="gl-ev-desc">{e.description}</p>}
                {e.dressCode && (
                  <p className="gl-ev-dress">
                    <InfoGlyph icon="dress" />
                    <span>{e.dressCode}</span>
                  </p>
                )}
              </div>
              <div className="gl-ev-where">
                {(e.venueName || e.address) && (
                  <p className="gl-ev-place">
                    {e.venueName && <strong>{e.venueName}</strong>}
                    {e.address && <span>{e.address}</span>}
                  </p>
                )}
                <EventActions event={e} />
              </div>
              {e.image?.url && (
                <div className="gl-ev-img">
                  <Img media={e.image} alt={e.name} />
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </Section>
  );
}
