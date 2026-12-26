import { eventStartMs, formatLongDate, formatTime } from '@nimantran/shared';
import { useExperience, type SectionProps } from '../../experience/context';
import { useCountdown } from '../../sections/Countdown';
import { CalendarButton, DEFAULT_TITLES, Section, SectionHead } from '../../sections/kit';
import { MoonPhase, moonPhaseName, moonPhaseOf } from './art';

const C = 2 * Math.PI * 44;

function Ring({ value, max, label, n }: { value: number; max: number; label: string; n: number }) {
  const f = Math.min(1, value / max);
  return (
    <div className="cn-ring">
      <svg viewBox="0 0 100 100" aria-hidden focusable="false">
        <circle cx="50" cy="50" r="44" className="cn-ring-track" fill="none" strokeWidth="1.4" />
        <circle cx="50" cy="50" r="44" className="cn-ring-fill" fill="none" strokeWidth="2.6" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - f)} transform="rotate(-90 50 50)" />
      </svg>
      <span className="cn-ring-num">{String(n).padStart(2, '0')}</span>
      <span className="cn-ring-label">{label}</span>
    </div>
  );
}

/** Countdown styled as the moon that will hang over the wedding night. */
export function ChandniCountdown({ tone }: SectionProps) {
  const { t, lang, content, main } = useExperience();
  const target = main ? eventStartMs(main) : null;
  const left = useCountdown(target);
  if (!main) return null;
  const phase = moonPhaseOf(main.date);
  return (
    <Section id="countdown" tone={tone} className="cn-count">
      <SectionHead title={content.countdown.title || t(DEFAULT_TITLES.countdown)} />
      {phase !== null && (
        <div className="cn-count-moon" data-reveal="zoom">
          <span className="cn-count-halo" aria-hidden />
          <MoonPhase phase={phase} className="cn-count-phase" />
        </div>
      )}
      <p className="cn-count-date" data-reveal="fade">
        {main.name} · {formatLongDate(main.date, lang)}
        {main.startTime ? `, ${formatTime(main.startTime, lang)}` : ''}
      </p>
      {phase !== null && (
        <p className="cn-count-note" data-reveal="fade">
          {t('The moon will be a {phase} that night.', { phase: t(moonPhaseName(phase)) })}
        </p>
      )}
      {left && !left.done ? (
        <div className="cn-rings" role="timer" aria-live="off" data-stagger="0.1">
          <Ring value={left.days} max={100} n={left.days} label={left.days === 1 ? t('day') : t('days')} />
          <Ring value={left.hours} max={24} n={left.hours} label={left.hours === 1 ? t('hour') : t('hours')} />
          <Ring value={left.minutes} max={60} n={left.minutes} label={t('minutes')} />
          <Ring value={left.seconds} max={60} n={left.seconds} label={t('seconds')} />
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
