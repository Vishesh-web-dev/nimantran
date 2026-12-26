import { telLink, whatsappLink, type Person } from '@nimantran/shared';
import { useExperience, useTheme, type SectionProps } from '../experience/context';
import { Img, lines } from '../lib/media';
import { BlessingMark } from '../ornaments/symbols';
import { InfoGlyph } from '../ornaments/icons';
import { DEFAULT_TITLES, Section, SectionHead } from './kit';

export function Blessing({ tone }: SectionProps) {
  const { content } = useExperience();
  const { symbol, mantra, lead, elders } = content.blessing;
  const sacredClass = symbol === 'bismillah' ? 'blessing-mantra arabic' : 'blessing-mantra';
  return (
    <Section id="blessing" tone={tone} narrow>
      <div className="blessing">
        <BlessingMark symbol={symbol} />
        {mantra && (
          <p className={sacredClass} lang={symbol === 'bismillah' ? 'ar' : symbol === 'ik-onkar' ? 'pa' : symbol === 'cross' ? 'en' : 'sa'} data-reveal="fade" data-delay="0.3">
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

export function Invite({ tone }: SectionProps) {
  const { t, content, guest, names, joiner } = useExperience();
  const { hosts, line, closing } = content.invite;
  const { bride, groom, order } = content.couple;
  const [first, second] = order === 'bride-first' ? [bride, groom] : [groom, bride];
  const general = content.kind === 'general' && content.title;
  return (
    <Section id="invite" tone={tone} narrow>
      <div className="inv">
        {guest && (
          <p className="inv-dear" data-reveal="rise">
            {t('Dear {name},', { name: guest.name })}
          </p>
        )}
        {guest?.personalMessage && (
          <p className="inv-personal" data-reveal="fade">
            {guest.personalMessage}
          </p>
        )}
        {hosts && (
          <p className="inv-hosts" data-split="lines">
            {hosts}
          </p>
        )}
        {line && (
          <p className="inv-line" data-reveal="fade" data-delay="0.2">
            {line}
          </p>
        )}
        <h2 className="inv-names" data-reveal="zoom">
          {general ? (
            content.title
          ) : (
            <>
              <span className="inv-name">{first.fullName || names[0]}</span>
              <span className="amp">{joiner}</span>
              <span className="inv-name">{second.fullName || names[1]}</span>
            </>
          )}
        </h2>
        {closing && (
          <p className="inv-closing" data-reveal="fade">
            {closing}
          </p>
        )}
      </div>
    </Section>
  );
}

export function PersonCard({ person, fallback }: { person: Person; fallback: string }) {
  const { Frame } = useTheme();
  return (
    <article className="person">
      {person.photo?.url && (
        <div className="person-photo">
          <Frame shape="arch" reveal>
            <Img media={person.photo} alt={person.fullName || person.name} />
          </Frame>
        </div>
      )}
      <h3 className="person-name" data-split="chars">
        {person.name || fallback}
      </h3>
      {person.fullName && person.fullName !== person.name && (
        <p className="person-full" data-reveal="fade" data-delay="0.2">
          {person.fullName}
        </p>
      )}
      {person.parents && (
        <p className="person-parents" data-reveal="fade" data-delay="0.3">
          {person.parents}
        </p>
      )}
      {person.about && (
        <p className="person-about" data-reveal="rise" data-delay="0.35">
          {person.about}
        </p>
      )}
      {person.instagram && (
        <a className="person-ig link" href={`https://instagram.com/${person.instagram.replace(/^@/, '')}`} target="_blank" rel="noreferrer">
          <InfoGlyph icon="instagram" className="icon" />@{person.instagram.replace(/^@/, '')}
        </a>
      )}
    </article>
  );
}

export function Couple({ tone }: SectionProps) {
  const { t, content } = useExperience();
  const { bride, groom, order } = content.couple;
  const people = order === 'bride-first' ? [[bride, t('Bride')], [groom, t('Groom')]] as const : [[groom, t('Groom')], [bride, t('Bride')]] as const;
  return (
    <Section id="couple" tone={tone}>
      <SectionHead title={t(DEFAULT_TITLES.couple)} />
      <div className="couple">
        <PersonCard person={people[0][0]} fallback={people[0][1]} />
        <div className="couple-amp" aria-hidden data-reveal="zoom">
          &amp;
        </div>
        <PersonCard person={people[1][0]} fallback={people[1][1]} />
      </div>
    </Section>
  );
}

export function Families({ tone }: SectionProps) {
  const { t, content } = useExperience();
  const { families, couple } = content;
  const sides =
    couple.order === 'bride-first'
      ? [
          { key: 'bride', title: families.bride.title || t("{name}'s family", { name: couple.bride.name || t('Bride') }), members: families.bride.members },
          { key: 'groom', title: families.groom.title || t("{name}'s family", { name: couple.groom.name || t('Groom') }), members: families.groom.members },
        ]
      : [
          { key: 'groom', title: families.groom.title || t("{name}'s family", { name: couple.groom.name || t('Groom') }), members: families.groom.members },
          { key: 'bride', title: families.bride.title || t("{name}'s family", { name: couple.bride.name || t('Bride') }), members: families.bride.members },
        ];
  return (
    <Section id="families" tone={tone}>
      <SectionHead title={families.title || t(DEFAULT_TITLES.families)} />
      <div className="fam">
        {sides
          .filter((s) => s.members.trim())
          .map((s) => (
            <div className="fam-col" key={s.key}>
              <h3 className="fam-title" data-reveal="fade">
                {s.title}
              </h3>
              <ul className="fam-members" data-stagger="0.08">
                {lines(s.members).map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
            </div>
          ))}
      </div>
    </Section>
  );
}

export function Story({ tone }: SectionProps) {
  const { t, content } = useExperience();
  const { Frame } = useTheme();
  return (
    <Section id="story" tone={tone}>
      <SectionHead title={content.story.title || t(DEFAULT_TITLES.story)} />
      <ol className="story">
        {content.story.items.map((item, i) => (
          <li className="story-item" key={i} data-side={i % 2 ? 'right' : 'left'}>
            {item.image?.url && (
              <div className="story-media">
                <Frame shape="rect" reveal>
                  <Img media={item.image} alt={item.title} />
                </Frame>
              </div>
            )}
            <div className="story-copy" data-reveal="rise">
              {item.date && <p className="story-date">{item.date}</p>}
              {item.title && <h3 className="story-title">{item.title}</h3>}
              {item.text && <p className="story-text">{item.text}</p>}
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}

export function Info({ tone }: SectionProps) {
  const { t, content } = useExperience();
  const { info, contacts } = content;
  return (
    <Section id="info" tone={tone}>
      <SectionHead title={info.title || t(DEFAULT_TITLES.info)} />
      {info.items.length > 0 && (
        <ul className="info" data-stagger="0.08">
          {info.items.map((item, i) => (
            <li className="info-item" key={i}>
              <span className="info-icon">
                <InfoGlyph icon={item.icon} />
              </span>
              <div>
                <h3 className="info-title">{item.title}</h3>
                {item.text && <p className="info-text">{item.text}</p>}
                {item.link && (
                  <a className="link" href={item.link} target="_blank" rel="noreferrer">
                    {t(linkLabel(item.link))}
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      {contacts.length > 0 && (
        <div className="contacts">
          <h3 className="contacts-title" data-reveal="fade">
            {t('Need help? Call us')}
          </h3>
          <ul className="contacts-list" data-stagger="0.1">
            {contacts.map((c, i) => (
              <li className="contact" key={i}>
                <div>
                  <p className="contact-name">{c.name}</p>
                  {c.role && <p className="contact-role">{c.role}</p>}
                </div>
                {c.phone && (
                  <span className="btn-row">
                    <a className="btn btn-sm" href={telLink(c.phone)} aria-label={t('Call {name}', { name: c.name })}>
                      <InfoGlyph icon="phone" />
                      {t('Call')}
                    </a>
                    <a className="btn btn-ghost btn-sm" href={whatsappLink(c.phone, t('Namaste! '))} target="_blank" rel="noreferrer" aria-label={t('WhatsApp {name}', { name: c.name })}>
                      <InfoGlyph icon="whatsapp" />
                    </a>
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </Section>
  );
}

function linkLabel(url: string): string {
  if (/maps\.(google|app)|goo\.gl\/maps|maps\.app/.test(url)) return 'Open map';
  if (/instagram\.com/.test(url)) return 'See on Instagram';
  return 'Open link';
}

export function Footer({ tone }: SectionProps) {
  const { t, content, names } = useExperience();
  const { footer, branding } = content;
  const mono = branding.monogram || `${names[0].charAt(0)}${names[1].charAt(0)}`;
  // The brand stays a link; its place in the sentence depends on the language.
  const [madeBefore, madeAfter] = t('Made with {brand}').split('{brand}');
  return (
    <Section id="footer" tone={tone} className="foot" narrow>
      {branding.logo?.url ? (
        <Img media={branding.logo} alt={t('Logo')} className="foot-logo" data-reveal="zoom" />
      ) : (
        <div className="foot-monogram" data-reveal="zoom">
          {mono}
        </div>
      )}
      {footer.message && (
        <p className="foot-message" data-split="lines">
          {footer.message}
        </p>
      )}
      {footer.signoff && (
        <p className="foot-signoff" data-reveal="fade" data-delay="0.2">
          {footer.signoff}
        </p>
      )}
      {footer.hashtag && (
        <p className="foot-tag" data-reveal="fade" data-delay="0.3">
          {footer.hashtag.startsWith('#') ? footer.hashtag : `#${footer.hashtag}`}
        </p>
      )}
      <p className="foot-made">
        {madeBefore}
        <a href="/">Nimantran</a>
        {madeAfter}
      </p>
    </Section>
  );
}
