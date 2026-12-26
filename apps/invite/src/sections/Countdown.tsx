import { eventStartMs, formatLongDate, formatTime } from '@nimantran/shared';
import { useEffect, useState } from 'react';
import { useExperience, type SectionProps } from '../experience/context';
import { CalendarButton, DEFAULT_TITLES, Section, SectionHead } from './kit';

export function useCountdown(target: number | null) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!target) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [target]);
  if (!target) return null;
  const diff = Math.max(0, target - now);
  return {
    done: diff === 0,
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor(diff / 3_600_000) % 24,
    minutes: Math.floor(diff / 60_000) % 60,
    seconds: Math.floor(diff / 1000) % 60,
  };
}

export function Countdown({ tone }: SectionProps) {
  const { t, lang, content, main } = useExperience();
  const target = main ? eventStartMs(main) : null;
  const left = useCountdown(target);
  if (!main) return null;
  const cells: Array<[number, string]> = left
    ? [
        [left.days, left.days === 1 ? t('day') : t('days')],
        [left.hours, left.hours === 1 ? t('hour') : t('hours')],
        [left.minutes, t('minutes')],
        [left.seconds, t('seconds')],
      ]
    : [];
  return (
    <Section id="countdown" tone={tone} className="cd">
      <SectionHead title={content.countdown.title || t(DEFAULT_TITLES.countdown)} />
      <p className="cd-date" data-reveal="fade">
        {main.name} · {formatLongDate(main.date, lang)}
        {main.startTime ? `, ${formatTime(main.startTime, lang)}` : ''}
      </p>
      {left && !left.done ? (
        <div className="cd-grid" data-stagger="0.1" role="timer" aria-live="off">
          {cells.map(([n, label]) => (
            <div className="cd-cell" key={label}>
              <span className="cd-num">{String(n).padStart(2, '0')}</span>
              <span className="cd-label">{label}</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="cd-done">{t('The celebrations have begun.')}</p>
      )}
      {left && !left.done && (
        <div className="cd-actions btn-row center" data-reveal="fade">
          <CalendarButton event={main} className="btn" />
        </div>
      )}
    </Section>
  );
}
