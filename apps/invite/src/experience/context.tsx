import { createContext, useContext, type ComponentType, type ReactNode } from 'react';
import type {
  Lang,
  InvitationContent,
  InvitationEvent,
  PublicGuest,
  PublicInvitation,
  RsvpSubmit,
  SectionKey,
  ThemeId,
} from '@nimantran/shared';
import type { ParticlePreset } from '../engine/particles';
import type { T } from '../i18n/t';

export type ExperienceMode = 'live' | 'demo' | 'preview';

export interface ExperienceData {
  mode: ExperienceMode;
  slug: string;
  /** Language the page is shown in. */
  lang: Lang;
  /** Fixed UI text in that language: t('Will you join us?'). */
  t: T;
  /** The couple's content, already translated into `lang` where a translation exists. */
  content: InvitationContent;
  guest: PublicGuest | null;
  rsvp: PublicInvitation['rsvp'];
  wishes: PublicInvitation['wishes'];
  rsvpClosed: boolean;
  /** The intro has finished; hero entrance animations may run. */
  opened: boolean;
  /** Names in title order. */
  names: [string, string];
  /** Joiner, e.g. "weds". */
  joiner: string;
  /** Events visible to this visitor, in order. */
  events: InvitationEvent[];
  /** Is this section turned on (and has something to show)? */
  shows(key: SectionKey): boolean;
  /** Event used for the countdown / save-the-date. */
  main: InvitationEvent | undefined;
  actions: ExperienceActions;
}

export interface ExperienceActions {
  rsvp(body: RsvpSubmit): Promise<{ attending: string; guestCount: number }>;
  wish(body: { name: string; message: string; website?: string }): Promise<{ id: string; name: string; message: string; createdAt: string }>;
}

const Ctx = createContext<ExperienceData | null>(null);
const ThemeCtx = createContext<ThemeModule | null>(null);

export function ThemeProvider({ value, children }: { value: ThemeModule; children: ReactNode }) {
  return <ThemeCtx.Provider value={value}>{children}</ThemeCtx.Provider>;
}

export function useTheme(): ThemeModule {
  const v = useContext(ThemeCtx);
  if (!v) throw new Error('useTheme outside ThemeProvider');
  return v;
}

export function ExperienceProvider({ value, children }: { value: ExperienceData; children: ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useExperience(): ExperienceData {
  const v = useContext(Ctx);
  if (!v) throw new Error('useExperience outside ExperienceProvider');
  return v;
}

export interface IntroProps {
  /** Call synchronously inside the tap handler: starts music, unlocks audio. */
  onBegin(): void;
  /** Call when the page underneath should start its entrance (may overlap the intro's exit). */
  onReveal(): void;
  /** Call when the opening animation has finished; the intro unmounts. */
  onDone(): void;
}

export interface SectionProps {
  /** Alternating background tone, decided by the page flow. */
  tone: 'a' | 'b';
  index: number;
}

export interface FrameProps {
  children: ReactNode;
  className?: string;
  /** Visual variant the theme may interpret (e.g. arch vs. circle). */
  shape?: 'arch' | 'circle' | 'rect';
  reveal?: boolean;
}

export interface ThemeModule {
  id: ThemeId;
  /** Root class carrying the theme's CSS variables and section skins. */
  className: string;
  Intro: ComponentType<IntroProps>;
  Hero: ComponentType;
  /** Section replacements (e.g. Haveli's horizontal walk for the couple). */
  sections?: Partial<Record<SectionKey, ComponentType<SectionProps>>>;
  /** Sections this theme renders inside a combined piece; skipped in the main flow. */
  absorbed?: SectionKey[];
  /** Ornament between sections. */
  Divider: ComponentType<{ index: number }>;
  /** Frame for portraits and photos. */
  Frame: ComponentType<FrameProps>;
  /** Small flourish above section titles. */
  Flourish: ComponentType<{ className?: string }>;
  particles: ParticlePreset;
  /** Particle density multiplier. */
  particleIntensity?: number;
  /** Colour of the browser chrome on phones. */
  themeColor: string;
}
