import type { EventIcon } from '@nimantran/shared';
import type { SVGProps } from 'react';

/** Hand-drawn line icons (24×24, stroke = currentColor) for events and info cards. */

type P = SVGProps<SVGSVGElement>;

function Svg({ children, ...rest }: P) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden {...rest}>
      {children}
    </svg>
  );
}

const EVENT_PATHS: Record<EventIcon, React.ReactNode> = {
  'ganesh-puja': (
    <>
      <path d="M12 3c1.6 2.2 2.4 3.6 2.4 4.8a2.4 2.4 0 0 1-4.8 0C9.6 6.6 10.4 5.2 12 3z" />
      <path d="M5 14c0 3 3.1 5 7 5s7-2 7-5H5z" />
      <path d="M8 19.5h8M12 10.6V14" />
    </>
  ),
  haldi: (
    <>
      <path d="M3.5 12h17c-.4 4.4-3.9 7.5-8.5 7.5S3.9 16.4 3.5 12z" />
      <path d="M7 12c.6-1.6 2.4-2.6 5-2.6s4.4 1 5 2.6" />
      <circle cx="12" cy="5.5" r="1.6" />
      <path d="M9.4 6.8 7.8 5.6M14.6 6.8l1.6-1.2" />
    </>
  ),
  mehendi: (
    <>
      <path d="M8 21v-6.5L5.6 11a1.3 1.3 0 0 1 2.1-1.5L9 11V4.6a1.2 1.2 0 0 1 2.4 0V10V3.6a1.2 1.2 0 0 1 2.4 0V10V4.6a1.2 1.2 0 0 1 2.4 0V10V6.6a1.2 1.2 0 0 1 2.4 0V14c0 3.6-2.2 7-6 7H8z" />
      <circle cx="13.2" cy="15" r="1.5" />
      <path d="M13.2 12.2v.6M13.2 17.2v.6M10.4 15h.6M15.4 15h.6" />
    </>
  ),
  sangeet: (
    <>
      <ellipse cx="12" cy="12" rx="8.5" ry="4.2" />
      <path d="M3.5 12v3.4c0 2.3 3.8 4.2 8.5 4.2s8.5-1.9 8.5-4.2V12" />
      <path d="M8 7.9 6.5 16.6M16 7.9l1.5 8.7M12 7.8v11.8" />
    </>
  ),
  cocktail: (
    <>
      <path d="M4.5 4.5h15L12 13 4.5 4.5z" />
      <path d="M12 13v7M8.5 20h7M7.2 7.6h9.6" />
      <circle cx="17.6" cy="3.6" r="1.4" />
    </>
  ),
  baraat: (
    <>
      <path d="M6.5 20v-5.5C5 13.6 4.4 12 4.8 10.2l1.7-5 2.2 2.4c2.3-.8 5.1-.4 7 1.3 1.6 1.4 2.4 3.6 2.3 6.1V20" />
      <path d="M10.5 20v-3.5h4V20M6.5 5.2 5 3.5" />
      <circle cx="7.4" cy="10.2" r=".6" fill="currentColor" />
    </>
  ),
  wedding: (
    <>
      <path d="M7 8.5c0-2.8 2.2-5 5-5s5 2.2 5 5" />
      <path d="M5.5 8.5h13l-1.2 3H6.7z" />
      <path d="M7.5 11.5 9 20.5h6l1.5-9" />
      <path d="M12 3.5V2M9.6 14.6c1.4.9 3.4.9 4.8 0" />
    </>
  ),
  pheras: (
    <>
      <path d="M12 3.5c2.4 2.6 3.6 4.7 3.6 6.4A3.6 3.6 0 0 1 12 13.5a3.6 3.6 0 0 1-3.6-3.6c0-1.7 1.2-3.8 3.6-6.4z" />
      <path d="M12 9.2c.8.9 1.2 1.6 1.2 2.1a1.2 1.2 0 0 1-2.4 0c0-.5.4-1.2 1.2-2.1z" />
      <path d="M5 15.5h14l-1.6 4.5H6.6z" />
      <path d="M3.5 15.5h17" />
    </>
  ),
  nikah: (
    <>
      <path d="M15.5 4.2a7.8 7.8 0 1 0 4.3 12.3A6.4 6.4 0 1 1 15.5 4.2z" />
      <path d="m17.4 7.2.6 1.6 1.7.1-1.3 1.1.4 1.7-1.4-.9-1.5.9.5-1.7-1.3-1.1 1.7-.1z" />
    </>
  ),
  'anand-karaj': (
    <>
      <circle cx="12" cy="11" r="4.2" />
      <path d="M12 3v16.5M9.2 20.5h5.6" />
      <path d="M6.5 8.2C4.6 10.6 5 14 7.4 15.8M17.5 8.2c1.9 2.4 1.5 5.8-.9 7.6" />
    </>
  ),
  church: (
    <>
      <path d="M12 2.5v4M10.2 4.3h3.6" />
      <path d="M7 20.5V11l5-4.5 5 4.5v9.5" />
      <path d="M3.5 20.5h17M10.2 20.5v-3.6a1.8 1.8 0 0 1 3.6 0v3.6" />
      <circle cx="12" cy="11.6" r="1.4" />
    </>
  ),
  reception: (
    <>
      <path d="M12 2.5v3M6 8.5c0 1.7 2.7 3 6 3s6-1.3 6-3" />
      <path d="M6 8.5c0-1.7 2.7-3 6-3s6 1.3 6 3" />
      <path d="M7.5 11v2.4M12 11.6v3M16.5 11v2.4M5.6 15.5l1.9-2.1M18.4 15.5l-1.9-2.1" />
      <path d="M9 19c.8.9 1.8 1.4 3 1.4s2.2-.5 3-1.4" />
    </>
  ),
  engagement: (
    <>
      <circle cx="12" cy="15" r="5.5" />
      <path d="m9.5 4 2.5 3.6L14.5 4 12 2.5z" />
      <path d="M9.5 4h5" />
    </>
  ),
  party: (
    <>
      <path d="M4 20 8.6 7.6 16.4 15.4z" />
      <path d="M12.5 7.5c1-1.5 1-3 .2-4.5M16.5 11.5c1.5-1 3-1 4.5-.2M14.6 9.4l3.8-3.8" />
      <circle cx="19" cy="4" r=".8" fill="currentColor" />
      <circle cx="20.5" cy="8" r=".6" fill="currentColor" />
    </>
  ),
  dinner: (
    <>
      <circle cx="12" cy="13" r="6.2" />
      <circle cx="12" cy="13" r="3.4" />
      <path d="M3 3.5V9c0 .9.7 1.6 1.6 1.6M4.6 3.5v17M21 3.5c-1.3 0-2 1.8-2 4.5 0 1.7.8 2.5 2 2.5v10" />
    </>
  ),
  other: (
    <>
      <path d="m12 3 2.3 5.2 5.7.6-4.3 3.8 1.3 5.6L12 15.3l-5 2.9 1.3-5.6L4 8.8l5.7-.6z" />
    </>
  ),
};

export function EventGlyph({ icon, ...rest }: { icon: EventIcon } & P) {
  return <Svg {...rest}>{EVENT_PATHS[icon] ?? EVENT_PATHS.other}</Svg>;
}

const INFO_PATHS: Record<string, React.ReactNode> = {
  hashtag: <path d="M9 3.5 7 20.5M17 3.5l-2 17M4 8.5h16.5M3.5 15.5H20" />,
  weather: (
    <>
      <circle cx="9" cy="9" r="3.4" />
      <path d="M9 2.5v1.4M3.9 4.4l1 1M2.5 9h1.4M14.1 4.4l-1 1" />
      <path d="M8.5 20.5h9a3.5 3.5 0 0 0 .4-7 5 5 0 0 0-9.5 1.4 2.8 2.8 0 0 0 .1 5.6z" />
    </>
  ),
  parking: (
    <>
      <rect x="4" y="3.5" width="16" height="17" rx="4" />
      <path d="M9.5 16.5v-9h3.2a2.8 2.8 0 0 1 0 5.6H9.5" />
    </>
  ),
  stay: (
    <>
      <path d="M3 18.5V6M3 14h18v4.5M21 14v-2.5a3 3 0 0 0-3-3h-7V14" />
      <circle cx="7" cy="10.6" r="1.8" />
    </>
  ),
  dress: (
    <>
      <path d="M9 3.5h6l-1 3 4.5 13.5h-13L10 6.5z" />
      <path d="M8.2 11.5h7.6" />
    </>
  ),
  gift: (
    <>
      <rect x="3.5" y="8.5" width="17" height="4" rx="1" />
      <path d="M5 12.5v8h14v-8M12 8.5v12" />
      <path d="M12 8.5C10.5 5 7 4.5 7 6.6S10 8.5 12 8.5zM12 8.5c1.5-3.5 5-4 5-1.9S14 8.5 12 8.5z" />
    </>
  ),
  food: (
    <>
      <path d="M3.5 13h17a8.5 8.5 0 0 1-17 0z" />
      <path d="M8 9.5c0-1.4 1.4-1.6 1.4-3S8 4.8 8 4M12 9.5c0-1.4 1.4-1.6 1.4-3S12 4.8 12 4M16 9.5c0-1.4 1.4-1.6 1.4-3S16 4.8 16 4" />
    </>
  ),
  travel: (
    <>
      <path d="M2.5 13.5 21 6.5l-3.4 12.2-5.4-3.5-3 3.3v-4.8L18 8.1" />
    </>
  ),
  staff: (
    <>
      <circle cx="12" cy="7" r="3.5" />
      <path d="M4.5 20.5c.6-4 3.6-6.5 7.5-6.5s6.9 2.5 7.5 6.5" />
    </>
  ),
  phone: <path d="M6.5 3.5h3l1.5 4-2 1.4a11 11 0 0 0 6.1 6.1l1.4-2 4 1.5v3a2 2 0 0 1-2.2 2A17 17 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2z" />,
  camera: (
    <>
      <path d="M3.5 8.5a2 2 0 0 1 2-2h2.5l1.6-2.5h4.8l1.6 2.5h2.5a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z" />
      <circle cx="12" cy="13" r="3.6" />
    </>
  ),
  heart: <path d="M12 20s-7.5-4.4-7.5-10a4.3 4.3 0 0 1 7.5-2.9A4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10z" />,
  info: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5.5M12 7.6v.2" />
    </>
  ),
  map: (
    <>
      <path d="M12 21s-6.5-5.8-6.5-11a6.5 6.5 0 0 1 13 0c0 5.2-6.5 11-6.5 11z" />
      <circle cx="12" cy="10" r="2.4" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  whatsapp: (
    <>
      <path d="M4 20l1.2-4A8.5 8.5 0 1 1 8.4 19z" />
      <path d="M9 8.6c0 3.4 3 6.2 6.2 6.4l.9-1.7-2-1-.9 1c-1.2-.5-2.2-1.5-2.7-2.7l1-.9-1-2-1.5.9z" />
    </>
  ),
  instagram: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r=".8" fill="currentColor" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6 6 18" />,
  left: <path d="m14.5 5-7 7 7 7" />,
  right: <path d="m9.5 5 7 7-7 7" />,
  play: <path d="M8 5.5v13l10.5-6.5z" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  down: <path d="m6 9.5 6 6 6-6" />,
};

export type InfoIconName = keyof typeof INFO_PATHS;

export function InfoGlyph({ icon, ...rest }: { icon: string } & P) {
  return <Svg {...rest}>{INFO_PATHS[icon] ?? INFO_PATHS.info}</Svg>;
}
