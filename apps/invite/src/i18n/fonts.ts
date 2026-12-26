import rasaItalic from '@fontsource-variable/rasa/files/rasa-gujarati-wght-italic.woff2?url';
import rasa from '@fontsource-variable/rasa/files/rasa-gujarati-wght-normal.woff2?url';
import notoSans from '@fontsource-variable/noto-sans-gujarati/files/noto-sans-gujarati-gujarati-wght-normal.woff2?url';

/**
 * Gujarati letters for every template font.
 *
 * The templates' Latin faces have no Gujarati glyphs. Rather than touching
 * every font-family stack, each Latin family gets an extra face that covers
 * only the Gujarati block, so "કબીર & મીરા" set in Bodoni Moda draws the
 * Gujarati from Rasa and the "&" from Bodoni. Display, serif and script faces
 * map to Rasa (scripts to its italic); sans faces to Noto Sans Gujarati.
 * Nothing downloads unless Gujarati text is on the page.
 */
const GUJARATI = 'U+0964-0965, U+0A80-0AFF, U+200C-200D, U+20B9, U+25CC';

const SERIF = ['Bodoni Moda', 'Gloock', 'Marcellus', 'Rozha One', 'Yatra One', 'Amiri', 'Aref Ruqaa', 'Spectral', 'Tiro Devanagari Sanskrit', 'Noto Serif Tamil'];
const SCRIPT = ['Pinyon Script'];
const SANS = ['Jost', 'Instrument Sans', 'Hind Madurai', 'Noto Sans Gurmukhi'];

let added = false;

export function loadGujaratiFonts(): void {
  if (added || typeof document === 'undefined' || !('fonts' in document)) return;
  added = true;
  const faces: FontFace[] = [];
  const add = (family: string, url: string, style: 'normal' | 'italic') =>
    faces.push(new FontFace(family, `url(${url}) format('woff2')`, { unicodeRange: GUJARATI, weight: '100 900', style, display: 'swap' }));
  for (const f of SERIF) {
    add(f, rasa, 'normal');
    add(f, rasaItalic, 'italic');
  }
  for (const f of SCRIPT) add(f, rasaItalic, 'normal');
  for (const f of SANS) add(f, notoSans, 'normal');
  for (const face of faces) document.fonts.add(face);
  // Start the two files now so the first Gujarati paint is not a fallback font.
  faces[0]?.load().catch(() => {});
  faces.find((f) => f.family === 'Jost')?.load().catch(() => {});
}
