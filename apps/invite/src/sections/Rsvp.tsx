import { formatLongDate, whatsappLink, type RsvpAttending } from '@nimantran/shared';
import { useMemo, useRef, useState, type FormEvent } from 'react';
import { bell, chimes } from '../engine/audio';
import { gsap } from '../engine/gsap';
import { particleBus } from '../engine/particles';
import { useExperience, type SectionProps } from '../experience/context';
import type { T } from '../i18n/t';
import { InfoGlyph } from '../ornaments/icons';
import { DEFAULT_TITLES, Section, SectionHead } from './kit';

const ATTEND: Array<{ value: RsvpAttending; label: string }> = [
  { value: 'yes', label: 'Joyfully accept' },
  { value: 'maybe', label: 'Not sure yet' },
  { value: 'no', label: 'Regretfully decline' },
];

const MEALS = [
  { value: 'veg', label: 'Vegetarian' },
  { value: 'jain', label: 'Jain' },
  { value: 'non-veg', label: 'Non-vegetarian' },
  { value: 'vegan', label: 'Vegan' },
] as const;
type Meal = '' | (typeof MEALS)[number]['value'];

export function Rsvp({ tone }: SectionProps) {
  const { t, lang, content, guest, rsvp: existing, rsvpClosed, events, actions, names } = useExperience();
  const max = guest?.maxGuests ?? content.rsvp.maxGuests;
  const [editing, setEditing] = useState(!existing);
  const [name, setName] = useState(existing?.name || guest?.name || '');
  const [phone, setPhone] = useState(existing?.phone ?? '');
  const [attending, setAttending] = useState<RsvpAttending | ''>(existing?.attending ?? '');
  const [count, setCount] = useState(Math.min(existing?.guestCount || 1, max));
  const [going, setGoing] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    for (const e of events) init[e.id] = existing ? existing.events.some((x) => x.eventId === e.id && x.attending) || existing.events.length === 0 : true;
    return init;
  });
  const [meal, setMeal] = useState<Meal>((existing?.meal as Meal) ?? '');
  const [message, setMessage] = useState(existing?.message ?? '');
  const [hp, setHp] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState<{ attending: string; guestCount: number } | null>(
    existing ? { attending: existing.attending, guestCount: existing.guestCount } : null,
  );
  const cardRef = useRef<HTMLDivElement>(null);
  const comes = attending === 'yes' || attending === 'maybe';

  const deadline = content.rsvp.deadline ? formatLongDate(content.rsvp.deadline, lang) : '';
  const waText = t('Namaste! This is {name} — about the wedding of {couple}.', { name: name || guest?.name || '', couple: `${names[0]} & ${names[1]}` });
  const wa = content.rsvp.whatsapp ? whatsappLink(content.rsvp.whatsapp, waText) : '';

  const summary = useMemo(() => {
    if (!done) return '';
    if (done.attending === 'no') return t('We will miss you, and we are grateful you let us know.');
    const chosen = events.filter((e) => going[e.id]).map((e) => e.name);
    const n = done.guestCount;
    const people = n === 1 ? t('{n} guest', { n }) : t('{n} guests', { n });
    const list = chosen.length && events.length > 1 ? joinNames(chosen, t) : '';
    if (done.attending === 'maybe') {
      return list
        ? t('We have pencilled in {people} for {events}. Update us whenever you know.', { people, events: list })
        : t('We have pencilled in {people}. Update us whenever you know.', { people });
    }
    return list ? t('We have saved {people} for {events}.', { people, events: list }) : t('We have saved {people}.', { people });
  }, [done, events, going, t]);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) return setError(t('Please tell us your name.'));
    if (!attending) return setError(t('Please choose whether you can come.'));
    if (comes && events.length > 1 && !events.some((ev) => going[ev.id])) return setError(t('Pick at least one event you will join.'));
    setBusy(true);
    const button = (e.nativeEvent as SubmitEvent).submitter as HTMLElement | null;
    try {
      const res = await actions.rsvp({
        code: guest?.code,
        name: name.trim(),
        phone: phone.trim(),
        attending,
        guestCount: comes ? count : 0,
        events: events.map((ev) => ({
          eventId: ev.id,
          attending: comes && (events.length === 1 || Boolean(going[ev.id])),
          count: comes && (events.length === 1 || going[ev.id]) ? count : 0,
        })),
        meal: comes ? meal : '',
        message: message.trim(),
        website: hp || undefined,
      });
      setDone(res);
      setEditing(false);
      if (res.attending !== 'no') {
        const r = button?.getBoundingClientRect();
        if (r) particleBus.burst(r.left + r.width / 2, r.top, 90);
        bell(660, 0.16);
        chimes(4, 1046);
      }
      requestAnimationFrame(() => {
        const card = cardRef.current;
        if (!card) return;
        gsap.from(card.querySelectorAll('.rsvp-done > *'), { autoAlpha: 0, y: 20, stagger: 0.1, duration: 0.8 });
        gsap.from(card.querySelectorAll('.rsvp-done-mark path'), { drawSVG: 0, duration: 1.1, delay: 0.15, ease: 'ceremony' });
      });
    } catch (err) {
      setError(err instanceof Error ? t(err.message) : t('That did not go through. Please try again.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Section id="rsvp" tone={tone}>
      <SectionHead title={content.rsvp.title || t(DEFAULT_TITLES.rsvp)} sub={content.rsvp.note || (deadline && !rsvpClosed ? t('Kindly respond by {date}.', { date: deadline }) : '')} />
      <div className="rsvp">
        <div className="rsvp-card" ref={cardRef} data-reveal="rise">
          {rsvpClosed && !done ? (
            <div className="rsvp-done">
              <h3 className="rsvp-done-title">{t('Responses are closed')}</h3>
              <p className="muted">{deadline ? t('The RSVP date was {date}.', { date: deadline }) : t('The RSVP date has passed.')} {t('If your plans changed, please call or message the family.')}</p>
            </div>
          ) : done && !editing ? (
            <div className="rsvp-done" aria-live="polite">
              <svg className="rsvp-done-mark" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <circle cx="32" cy="32" r="29" />
                {done.attending === 'no' ? <path d="M22 40c6-5 14-5 20 0M24 26h.01M40 26h.01" /> : <path d="m20 33 8 8 16-18" />}
              </svg>
              <h3 className="rsvp-done-title">
                {done.attending === 'no' ? t('Thank you, {name}', { name: firstName(name) }) : t('Thank you, {name}!', { name: firstName(name) })}
              </h3>
              <p className="muted">{summary}</p>
              {!rsvpClosed && (
                <div className="btn-row center" style={{ marginTop: '1.6rem' }}>
                  <button type="button" className="btn btn-ghost" onClick={() => setEditing(true)}>
                    {t('Change my response')}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <form className="form" onSubmit={submit} noValidate>
              <label className="field">
                <span className="field-label">{t('Your name')}</span>
                <input className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={120} required />
              </label>
              <fieldset className="field" style={{ border: 0, padding: 0, margin: 0 }}>
                <legend className="field-label" style={{ marginBottom: '0.5rem' }}>
                  {t('Will you be there?')}
                </legend>
                <div className="seg">
                  {ATTEND.map((a) => (
                    <label className="seg-opt" key={a.value}>
                      <input type="radio" name="attending" value={a.value} checked={attending === a.value} onChange={() => setAttending(a.value)} />
                      <span>{t(a.label)}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              {comes && (
                <>
                  <div className="field">
                    <span className="field-label" id="rsvp-count">
                      {t('How many of you, including you?')}
                    </span>
                    <div className="stepper" role="group" aria-labelledby="rsvp-count">
                      <button type="button" onClick={() => setCount((c) => Math.max(1, c - 1))} disabled={count <= 1} aria-label={t('One fewer')}>
                        −
                      </button>
                      <output aria-live="polite">{count}</output>
                      <button type="button" onClick={() => setCount((c) => Math.min(max, c + 1))} disabled={count >= max} aria-label={t('One more')}>
                        +
                      </button>
                    </div>
                    {max > 1 && <span className="field-hint">{t('Up to {max} on this invitation.', { max })}</span>}
                  </div>
                  {events.length > 1 && (
                    <fieldset className="field" style={{ border: 0, padding: 0, margin: 0 }}>
                      <legend className="field-label" style={{ marginBottom: '0.5rem' }}>
                        {t('Which celebrations will you join?')}
                      </legend>
                      <div className="ev-toggles">
                        {events.map((ev) => (
                          <label className="ev-toggle" key={ev.id}>
                            <input type="checkbox" checked={Boolean(going[ev.id])} onChange={(e) => setGoing((g) => ({ ...g, [ev.id]: e.target.checked }))} />
                            <span>
                              {ev.name}
                              {ev.date && <small>{formatLongDate(ev.date, lang)}</small>}
                            </span>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                  )}
                  {content.rsvp.askMeal && (
                    <fieldset className="field" style={{ border: 0, padding: 0, margin: 0 }}>
                      <legend className="field-label" style={{ marginBottom: '0.5rem' }}>
                        {t('Food preference')}
                      </legend>
                      <div className="seg" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
                        {MEALS.map((m) => (
                          <label className="seg-opt" key={m.value}>
                            <input type="radio" name="meal" value={m.value} checked={meal === m.value} onChange={() => setMeal(m.value)} />
                            <span>{t(m.label)}</span>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                  )}
                </>
              )}
              <label className="field">
                <span className="field-label">{t('Phone number')}</span>
                <input className="input" type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" maxLength={30} />
                <span className="field-hint">{t('Optional. Only so the family can reach you about travel or changes.')}</span>
              </label>
              <label className="field">
                <span className="field-label">{t('A note for the couple')}</span>
                <textarea className="input" value={message} onChange={(e) => setMessage(e.target.value)} maxLength={1000} placeholder={t('Optional')} />
              </label>
              <label className="hp" aria-hidden>
                Website
                <input tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} />
              </label>
              {error && (
                <p className="form-error" role="alert">
                  {error}
                </p>
              )}
              <div className="btn-row">
                <button className="btn" type="submit" disabled={busy} style={{ flex: '1 1 auto' }}>
                  {busy ? t('Sending…') : existing || done ? t('Update my response') : t('Send my response')}
                </button>
              </div>
            </form>
          )}
        </div>
        {wa && (
          <p className="rsvp-alt">
            {t('Prefer WhatsApp?')}{' '}
            <a className="link" href={wa} target="_blank" rel="noreferrer">
              <InfoGlyph icon="whatsapp" className="icon" style={{ display: 'inline', verticalAlign: '-0.25em' }} /> {t('Message the family')}
            </a>
          </p>
        )}
      </div>
    </Section>
  );
}

function firstName(n: string): string {
  return n.trim().split(/\s+/)[0] ?? '';
}

function joinNames(list: string[], t: T): string {
  if (list.length <= 1) return list.join('');
  return t('{a} and {b}', { a: list.slice(0, -1).join(', '), b: list[list.length - 1]! });
}
