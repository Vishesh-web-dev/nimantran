import { useState, type FormEvent } from 'react';
import { useExperience, type SectionProps } from '../experience/context';
import { gsap } from '../engine/gsap';
import { DEFAULT_TITLES, Section, SectionHead } from './kit';

export function Wishes({ tone }: SectionProps) {
  const { t, content, wishes, guest, actions } = useExperience();
  const [list, setList] = useState(wishes);
  const [shown, setShown] = useState(9);
  const [name, setName] = useState(guest?.name ?? '');
  const [message, setMessage] = useState('');
  const [hp, setHp] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) return setError(t('Please add your name so they know who it is from.'));
    if (message.trim().length < 2) return setError(t('Write a few words for the couple.'));
    setBusy(true);
    try {
      const wish = await actions.wish({ name: name.trim(), message: message.trim(), website: hp || undefined });
      setList((l) => [wish, ...l]);
      setMessage('');
      setSent(true);
      requestAnimationFrame(() => {
        const el = document.querySelector('.wall .wish');
        if (el) gsap.from(el, { autoAlpha: 0, y: -24, scale: 0.96, duration: 0.9 });
      });
    } catch (err) {
      setError(err instanceof Error ? t(err.message) : t('That did not go through. Please try again.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Section id="wishes" tone={tone}>
      <SectionHead title={content.wishes.title || t(DEFAULT_TITLES.wishes)} sub={content.wishes.note} />
      <div className="wishes-form" data-reveal="rise">
        <form className="form" onSubmit={submit} noValidate>
          <label className="field">
            <span className="field-label">{t('Your name')}</span>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={80} />
          </label>
          <label className="field">
            <span className="field-label">{t('Your wish')}</span>
            <textarea className="input" value={message} onChange={(e) => { setMessage(e.target.value); setSent(false); }} maxLength={600} placeholder={t('A blessing, a memory, a little advice…')} />
          </label>
          <label className="hp" aria-hidden>
            Website
            <input tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="btn-row">
            <button className="btn" type="submit" disabled={busy}>
              {busy ? t('Sending…') : sent ? t('Sent with love. Send another') : t('Send your wishes')}
            </button>
          </div>
        </form>
      </div>
      {list.length > 0 && (
        <>
          <ul className="wall">
            {list.slice(0, shown).map((w) => (
              <li className="wish" key={w.id}>
                <p>{w.message}</p>
                <p className="wish-name">{w.name}</p>
              </li>
            ))}
          </ul>
          {list.length > shown && (
            <div className="wish-more">
              <button type="button" className="btn btn-ghost" onClick={() => setShown((n) => n + 12)}>
                {t('Show more wishes')}
              </button>
            </div>
          )}
        </>
      )}
    </Section>
  );
}
