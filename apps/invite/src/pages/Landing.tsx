import '@fontsource/gloock/400.css';
import '@fontsource/instrument-sans/400.css';
import '@fontsource/instrument-sans/600.css';
import './landing.css';
import { THEME_LIST, type ThemeId } from '@nimantran/shared';
import { useEffect, useRef } from 'react';
import { gsap, prefersReducedMotion, SplitText, useGSAP } from '../engine/gsap';
import { archPath } from '../ornaments/arch';
import { InfoGlyph } from '../ornaments/icons';

function Motif({ id, colors }: { id: ThemeId; colors: string[] }) {
  const [, surface, , accent, highlight] = colors;
  switch (id) {
    case 'haveli':
      return (
        <svg viewBox="0 0 200 240" aria-hidden>
          <path d={`M0 0H200V240H0Z${archPath(120, 170, { x: 40, y: 50, spring: 70, lobes: 3 })}`} fill={accent} fillRule="evenodd" opacity=".9" />
          <path d={archPath(120, 170, { x: 40, y: 50, spring: 70, lobes: 3 })} fill="none" stroke={surface} strokeWidth="2" />
          {Array.from({ length: 9 }, (_, i) => (
            <circle key={i} cx={20 + i * 20} cy={22 + Math.sin((i / 8) * Math.PI) * 14} r="7" fill={i % 2 ? highlight : accent} />
          ))}
        </svg>
      );
    case 'chandni':
      return (
        <svg viewBox="0 0 200 240" aria-hidden>
          <path d="M128 52a56 56 0 1 0 36 92 46 46 0 1 1-36-92z" fill={accent} />
          {[[40, 40], [70, 90], [30, 150], [160, 40], [150, 190], [90, 200], [60, 60]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={i % 3 ? 1.8 : 3} fill={surface} />
          ))}
          <path d="M40 40 70 90 30 150M160 40l-10 150" stroke={surface} strokeOpacity=".35" strokeWidth="1" />
          <path d="M0 240V200l30-24 26 18 34-40 40 30 30-20 40 30v46z" fill={highlight} opacity=".5" />
        </svg>
      );
    case 'mangalam':
      return (
        <svg viewBox="0 0 200 240" aria-hidden fill="none" stroke={accent} strokeWidth="2.2">
          {Array.from({ length: 5 }, (_, r) => Array.from({ length: 5 }, (_, c) => <circle key={`${r}${c}`} cx={40 + c * 30} cy={60 + r * 30} r="2.2" fill={accent} stroke="none" />))}
          <path d="M55 75c15-15 30 15 45 0s30 15 45 0M55 105c15-15 30 15 45 0s30 15 45 0M55 135c15-15 30 15 45 0s30 15 45 0M55 165c15-15 30 15 45 0s30 15 45 0" />
          <path d="M100 20c6 10 6 18 0 24-6-6-6-14 0-24z" fill={highlight} stroke="none" />
        </svg>
      );
    case 'noor':
      return (
        <svg viewBox="0 0 200 240" aria-hidden>
          <path d={archPath(130, 200, { x: 35, y: 30, spring: 110 })} fill="none" stroke={accent} strokeWidth="2.5" />
          <g transform="translate(100 130)" fill="none" stroke={accent} strokeWidth="1.6">
            <rect x="-30" y="-30" width="60" height="60" />
            <rect x="-30" y="-30" width="60" height="60" transform="rotate(45)" />
            <circle r="12" fill={highlight} stroke="none" />
          </g>
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 200 240" aria-hidden>
          <circle cx="100" cy="120" r="56" fill={accent} />
          <circle cx="100" cy="120" r="44" fill="none" stroke={surface} strokeOpacity=".6" strokeDasharray="2 5" />
          <text x="100" y="134" textAnchor="middle" fontFamily="Gloock, serif" fontSize="40" fill={surface}>
            A&amp;R
          </text>
          <path d="M30 210c20-30 40-30 60-10M170 40c-20 20-40 20-60 4" stroke={highlight} strokeWidth="2" fill="none" />
        </svg>
      );
  }
}

const FEATURES: Array<{ icon: string; title: string; text: string }> = [
  { icon: 'heart', title: 'A personal link for every guest', text: 'Each family sees "Dear Sharma family" and only the events you invited them to.' },
  { icon: 'calendar', title: 'Private events', text: 'Keep the cocktail night or the haldi for close family. Everyone else never sees it.' },
  { icon: 'check', title: 'RSVPs with headcounts', text: 'Guests answer per event, with how many are coming and food preferences. You see it live.' },
  { icon: 'map', title: 'Maps and directions', text: 'Every venue opens in Google Maps with one tap, with calendar reminders for each event.' },
  { icon: 'play', title: 'Music that plays as they open it', text: 'Shehnai, santoor, sitar, bansuri or piano, or upload your own song.' },
  { icon: 'whatsapp', title: 'Send on WhatsApp', text: 'Your message and link are written for you. Tap, send, and see who opened it.' },
];

export function LandingPage() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    document.title = 'Nimantran · Wedding invitations that open like a celebration';
  }, []);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const q = gsap.utils.selector(root);
      const split = SplitText.create(q('.ld-title'), { type: 'lines,words', mask: 'lines' });
      gsap
        .timeline({ delay: 0.15 })
        .from(split.lines, { yPercent: 110, duration: 1.2, stagger: 0.1, ease: 'silk' })
        .from(q('.ld-lead, .ld-hero .btn-row'), { autoAlpha: 0, y: 20, stagger: 0.12, duration: 1 }, 0.5)
        .from(q('.ld-phone'), { autoAlpha: 0, y: 60, rotate: 4, duration: 1.6, ease: 'ceremony' }, 0.3);
      gsap.utils.toArray<HTMLElement>('.ld-card').forEach((card, i) => {
        gsap.from(card, { autoAlpha: 0, y: 50, duration: 1.1, delay: (i % 3) * 0.08, scrollTrigger: { trigger: card, start: 'top 90%', once: true } });
      });
    },
    { scope: root },
  );

  return (
    <div className="ld" ref={root}>
      <header className="ld-top">
        <a className="ld-mark" href="/">
          Nimantran
        </a>
        <a className="ld-link" href="/admin/">
          Open the studio
        </a>
      </header>

      <section className="ld-hero">
        <div className="ld-hero-copy">
          <h1 className="ld-title">Wedding invitations that open like the doors of a wedding home.</h1>
          <p className="ld-lead">
            Five animated templates, a personal link for every guest, RSVPs that land in your dashboard, maps, music and a wall of blessings. One link, sent on WhatsApp.
          </p>
          <div className="btn-row">
            <a className="ld-btn" href="#templates">
              See the templates
            </a>
            <a className="ld-btn ghost" href="/demo/haveli?guest=Sharma%20family">
              Open a sample invitation
            </a>
          </div>
        </div>
        <div className="ld-phone" aria-label="Live sample invitation">
          <iframe title="Sample invitation" src="/demo/haveli?guest=Sharma%20family" loading="lazy" />
        </div>
      </section>

      <section className="ld-section" id="templates">
        <h2 className="ld-h2">Five ways to say “please come”</h2>
        <p className="ld-sub">Every template opens with its own moment, then carries your story, events, map and RSVP.</p>
        <ul className="ld-grid">
          {THEME_LIST.map((t) => (
            <li className="ld-card" key={t.id} style={{ ['--c-bg' as string]: t.swatches[0], ['--c-ink' as string]: t.swatches[1], ['--c-accent' as string]: t.swatches[3] }}>
              <a className="ld-poster" href={`/demo/${t.id}`} aria-label={`Open the ${t.name} demo`}>
                <Motif id={t.id} colors={t.swatches} />
                <span className="ld-poster-name">{t.name}</span>
              </a>
              <div className="ld-card-body">
                <div className="ld-swatches" aria-hidden>
                  {t.swatches.map((c) => (
                    <i key={c} style={{ background: c }} />
                  ))}
                </div>
                <h3>{t.name}</h3>
                <p>{t.blurb}</p>
                <p className="ld-opening">
                  <strong>Opening:</strong> {t.opening}
                </p>
                <p className="ld-suits">{t.suits.join(' · ')}</p>
                <div className="ld-card-actions">
                  <a href={`/demo/${t.id}`}>Open the demo</a>
                  <a href={`/demo/${t.id}?guest=Sharma%20family`}>As a guest would see it</a>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="ld-section ld-how">
        <h2 className="ld-h2">From idea to every inbox in an evening</h2>
        <ol className="ld-steps">
          <li>
            <strong>Pick a template</strong> and fill in names, families, events and venues. The preview updates as you type.
          </li>
          <li>
            <strong>Add your photos, video and music</strong>, or keep the sample art until the shoot is done.
          </li>
          <li>
            <strong>Add guests</strong> one by one or from a spreadsheet, and choose which events each family sees.
          </li>
          <li>
            <strong>Send personal links on WhatsApp</strong> and watch openings, RSVPs and wishes arrive.
          </li>
        </ol>
      </section>

      <section className="ld-section">
        <h2 className="ld-h2">Everything a guest needs, nothing they have to install</h2>
        <ul className="ld-features">
          {FEATURES.map((f) => (
            <li key={f.title}>
              <InfoGlyph icon={f.icon} className="ld-feature-icon" />
              <div>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <footer className="ld-foot">
        <p>Nimantran · made for Indian weddings, from the haldi to the vidaai.</p>
        <a className="ld-link" href="/admin/">
          Open the studio
        </a>
      </footer>
    </div>
  );
}
