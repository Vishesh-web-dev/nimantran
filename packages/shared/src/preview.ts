import type { InvitationContent, Lang, SectionKey } from './content.js';
import type { PublicGuest } from './api.js';

/**
 * Live preview protocol between the admin editor and the invite site.
 *
 * The admin embeds `${SITE_URL}/preview` in an iframe (or opens it in a new
 * tab with window.open). The preview page announces itself with
 * PREVIEW_READY to window.parent (or window.opener); the admin answers with
 * PREVIEW_CONTENT and sends it again, debounced, on every edit.
 */
export const PREVIEW_READY = 'nimantran:preview-ready';
export const PREVIEW_CONTENT = 'nimantran:preview-content';

export interface PreviewReadyMessage {
  type: typeof PREVIEW_READY;
}

export interface PreviewContentMessage {
  type: typeof PREVIEW_CONTENT;
  content: InvitationContent;
  /** Show the page as this guest would see it (greeting, personal message). */
  guest?: PublicGuest | null;
  /** Skip the opening animation (default true while editing). */
  skipIntro?: boolean;
  /** Smoothly scroll to a section after rendering (e.g. the one being edited). */
  scrollTo?: SectionKey | null;
  /** Show the page in this language (default: the invitation's general-link language). */
  lang?: Lang;
}

export type PreviewMessage = PreviewReadyMessage | PreviewContentMessage;

export function isPreviewMessage(data: unknown): data is PreviewMessage {
  return Boolean(data && typeof data === 'object' && 'type' in data && String((data as { type: unknown }).type).startsWith('nimantran:'));
}
