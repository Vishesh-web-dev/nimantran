import { googleCalendarUrl, icsFile, type InvitationEvent, type SectionKey } from '@nimantran/shared';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useExperience, useTheme } from '../experience/context';

export const DEFAULT_TITLES: Record<SectionKey, string> = {
  blessing: '',
  invite: '',
  couple: 'Meet the couple',
  countdown: 'Counting the days',
  events: 'The celebrations',
  venue: 'Finding your way',
  story: 'Our story',
  gallery: 'Moments',
  families: 'Our families',
  info: 'Good to know',
  rsvp: 'Will you join us?',
  wishes: 'Blessings & wishes',
  footer: '',
};

export function Section({
  id,
  tone,
  className = '',
  narrow,
  children,
}: {
  id: SectionKey;
  tone: 'a' | 'b';
  className?: string;
  narrow?: boolean;
  children: ReactNode;
}) {
  return (
    <section id={`sec-${id}`} className={`sec sec-${id} ${className}`} data-tone={tone}>
      <div className={`sec-inner${narrow ? ' narrow' : ''}`}>{children}</div>
    </section>
  );
}

export function SectionHead({ title, sub }: { title: string; sub?: string }) {
  const { Flourish } = useTheme();
  return (
    <header className="sec-head">
      <Flourish className="sec-flourish" />
      <h2 className="sec-title" data-split="lines">
        {title}
      </h2>
      {sub ? (
        <p className="sec-sub" data-reveal="fade" data-delay="0.25">
          {sub}
        </p>
      ) : null}
    </header>
  );
}

/** "Add to calendar" with Google Calendar and a .ics download (Apple, Outlook). */
export function CalendarButton({ event, className = 'btn btn-ghost btn-sm' }: { event: InvitationEvent; className?: string }) {
  const { t, names, content } = useExperience();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const title = `${event.name} · ${content.kind === 'general' && content.title ? content.title : `${names[0]} & ${names[1]}`}`;
  const google = googleCalendarUrl(event, title);

  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  if (!google) return null;

  const downloadIcs = () => {
    const ics = icsFile(event, title, window.location.href);
    if (!ics) return;
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${event.name.replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').toLowerCase() || 'event'}.ics`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
    setOpen(false);
  };

  return (
    <div className="cal" ref={ref}>
      <button type="button" className={className} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {t('Add to calendar')}
      </button>
      {open && (
        <div className="cal-menu" role="menu">
          <a role="menuitem" href={google} target="_blank" rel="noreferrer" onClick={() => setOpen(false)}>
            {t('Google Calendar')}
          </a>
          <button role="menuitem" type="button" onClick={downloadIcs}>
            {t('Apple or Outlook calendar')}
          </button>
        </div>
      )}
    </div>
  );
}
