import { eventStartMs, formatLongDate, formatTime } from '@nimantran/shared';
import { useRef } from 'react';
import { gsap, prefersReducedMotion, useGSAP } from '../../engine/gsap';
import { useExperience, type SectionProps } from '../../experience/context';
import { Img, lines } from '../../lib/media';
import { EventGlyph, InfoGlyph } from '../../ornaments/icons';
import { BlessingMark } from '../../ornaments/symbols';
import { CalendarButton, DEFAULT_TITLES, Section, SectionHead } from '../../sections/kit';
import { useCountdown } from '../../sections/Countdown';
import { EventActions, eventWhen, PrivateTag } from '../../sections/Events';
import { Gopuram, TinyFlame } from './art';

/** Events as palm-leaf manuscripts (olai chuvadi) strung on one cord; they fan open as you scroll. */
export function MangalamEvents({ tone }: SectionProps) {
  const { t, lang, events } = useExperience();
  const list = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !list.current) return;
      gsap.utils.toArray<HTMLElement>('.mg-leaf', list.current).forEach((el, i) => {
        gsap.from(el, {
          rotate: i % 2 ? 7 : -7,
          y: 30,
          x: i % 2 ? 40 : -40,
          autoAlpha: 0,
          transformOrigin: '1.7rem 50%',
          duration: 1.5,
          ease: 'elastic.out(1, 0.7)',
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        });
      });
    },
    { scope: list },
  );

  return (
    <Section id="events" tone={tone} className="mg-events">
      <SectionHead title={t(DEFAULT_TITLES.events)} sub={t('Each ceremony, inscribed for you.')} />
      <div className="mg-olai" ref={list}>
        <span className="mg-cord-top" aria-hidden />
        {events.map((e, i) => (
          <article className="mg-leaf" key={e.id} style={{ '--tilt': `${i % 2 ? 0.5 : -0.5}deg` } as React.CSSProperties}>
            <div className="mg-leaf-bg" aria-hidden>
              <i />
            </div>
            <span className="mg-hole" aria-hidden />
            <PrivateTag event={e} />
            <div className="mg-leaf-body">
              <div className="mg-leaf-text">
                <div className="ev-top">
                  <span className="ev-icon">
                    <EventGlyph icon={e.icon} />
                  </span>
                  <div>
                    <h3 className="ev-name">{e.name}</h3>
                    <p className="ev-when">{eventWhen(e, lang)}</p>
                  </div>
                </div>
                <div className="ev-meta">
                  {(e.venueName || e.address) && (
                    <p className="ev-meta-row">
                      <InfoGlyph icon="map" />
                      <span>
                        {e.venueName}
                        {e.venueName && e.address ? <br /> : null}
                        {e.address && <span className="muted">{e.address}</span>}
                      </span>
                    </p>
                  )}
                  {e.dressCode && (
                    <p className="ev-meta-row">
                      <InfoGlyph icon="dress" />
                      <span>{e.dressCode}</span>
                    </p>
                  )}
                </div>
                {e.description && <p className="ev-desc">{e.description}</p>}
                <EventActions event={e} />
              </div>
              {e.image?.url && (
                <div className="mg-leaf-img">
                  <Img media={e.image} alt={e.name} />
                </div>
              )}
            </div>
          </article>
        ))}
        <span className="mg-cord-end" aria-hidden />
      </div>
    </Section>
  );
}

/** Countdown cells as temple niches, each with its own small lit flame. */
export function MangalamCountdown({ tone }: SectionProps) {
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
    <Section id="countdown" tone={tone} className="cd mg-cd">
      <SectionHead title={content.countdown.title || t(DEFAULT_TITLES.countdown)} />
      <p className="cd-date" data-reveal="fade">
        {main.name} · {formatLongDate(main.date, lang)}
        {main.startTime ? `, ${formatTime(main.startTime, lang)}` : ''}
      </p>
      {left && !left.done ? (
        <div className="cd-grid" data-stagger="0.12" role="timer" aria-live="off">
          {cells.map(([n, label], i) => (
            <div className="cd-cell mg-niche" key={label} style={{ '--d': `${i * -0.37}s` } as React.CSSProperties}>
              <TinyFlame className="mg-niche-flame" />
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

/** Blessing: Ganesha in a gold niche in front of a gopuram silhouette. */
export function MangalamBlessing({ tone }: SectionProps) {
  const { content } = useExperience();
  const { symbol, mantra, lead, elders } = content.blessing;
  return (
    <Section id="blessing" tone={tone} narrow className="mg-bless">
      <Gopuram className="mg-gopuram" />
      <div className="blessing mg-bless-in">
        {symbol === 'ganesha' ? (
          <div className="mg-niche-big">
            <BlessingMark symbol={symbol} className="blessing-symbol mg-bless-mark" />
          </div>
        ) : (
          <BlessingMark symbol={symbol} />
        )}
        {mantra && (
          <p className="blessing-mantra" lang={/[\u0B80-\u0BFF]/.test(mantra) ? 'ta' : 'sa'} data-reveal="fade" data-delay="0.3">
            {mantra}
          </p>
        )}
        {lead && (
          <p className="blessing-lead" data-split="lines">
            {lead}
          </p>
        )}
        {elders && (
          <ul className="blessing-elders" data-stagger="0.14">
            {lines(elders).map((l, i) => (
              <li key={i}>{l}</li>
            ))}
          </ul>
        )}
      </div>
    </Section>
  );
}
