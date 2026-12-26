import { AppError } from '../http/errors.js';

/**
 * English → Gujarati for invitation text and guest names.
 *
 * Wedding words a general translator gets wrong ("weds" → "marriage",
 * "Sangeet" → "music") come from a glossary; everything else goes to Google
 * Translate's free web endpoint in batches. The studio lets the couple
 * rewrite any line, so this only has to be a good first draft.
 */

const GLOSSARY: Record<string, string> = {
  weds: 'સંગ',
  and: 'અને',
  wedding: 'લગ્ન',
  'the wedding': 'લગ્ન',
  'shubh vivah': 'શુભ વિવાહ',
  'shubh lagna': 'શુભ લગ્ન',
  'shubh lagan': 'શુભ લગ્ન',
  engagement: 'સગાઈ',
  sagai: 'સગાઈ',
  reception: 'રિસેપ્શન',
  'wedding reception': 'લગ્ન રિસેપ્શન',
  haldi: 'હલ્દી',
  pithi: 'પીઠી',
  mehendi: 'મહેંદી',
  mehndi: 'મહેંદી',
  'mehendi ceremony': 'મહેંદી રસમ',
  sangeet: 'સંગીત સંધ્યા',
  'sangeet night': 'સંગીત સંધ્યા',
  garba: 'ગરબા',
  'garba night': 'ગરબા નાઈટ',
  dandiya: 'દાંડિયા',
  'dandiya raas': 'દાંડિયા રાસ',
  'raas garba': 'રાસ ગરબા',
  'ganesh puja': 'ગણેશ પૂજન',
  'ganesh pujan': 'ગણેશ પૂજન',
  'ganesh sthapana': 'ગણેશ સ્થાપના',
  'mandap muhurat': 'મંડપ મુહૂર્ત',
  mandvo: 'માંડવો',
  'grah shanti': 'ગ્રહ શાંતિ',
  mameru: 'મામેરું',
  baraat: 'જાન',
  jaan: 'જાન',
  'hast melap': 'હસ્તમેળાપ',
  pheras: 'ફેરા',
  phere: 'ફેરા',
  saptapadi: 'સપ્તપદી',
  kanyadaan: 'કન્યાદાન',
  vidaai: 'વિદાય',
  vidaay: 'વિદાય',
  cocktail: 'કોકટેલ',
  'cocktail night': 'કોકટેલ નાઈટ',
  'cocktail party': 'કોકટેલ પાર્ટી',
  dinner: 'ભોજન સમારંભ',
  lunch: 'બપોરનું ભોજન',
  nikah: 'નિકાહ',
  walima: 'વલીમા',
  'anand karaj': 'આનંદ કારજ',
  roka: 'રોકા',
  tilak: 'તિલક',
  family: 'પરિવાર',
};

/**
 * "Smt." reads as the end of a sentence to the translator, which then splits
 * "Daughter of Smt. Gayathri" in two. Drop the full stop of honorifics first.
 */
function prepare(text: string): string {
  return text.replace(/\b(Smt|Shrimati|Sou|Kum|Shri|Sri)\.\s*/g, '$1 ');
}

/** Google writes "Smt." as "શ્રીમતી." and glues "સ્વ.શ્રી"; tidy those up. */
function tidy(text: string): string {
  return text
    .replace(/(શ્રીમતી|શ્રી|કુ)\.(?=\s|$)/g, '$1')
    .replace(/સ્વ\.(?=\S)/g, 'સ્વ. ')
    .replace(/[ \t]+\n/g, '\n');
}

const ENDPOINT = 'https://translate.googleapis.com/translate_a/t?client=gtx&sl=en&tl=gu&format=text';
/** Keeps each request well under the endpoint's size limits. */
const MAX_BATCH_CHARS = 4500;

async function googleBatch(texts: string[]): Promise<string[]> {
  const body = new URLSearchParams();
  for (const t of texts) body.append('q', t);
  let res: Response;
  try {
    res = await fetch(ENDPOINT, {
      method: 'POST',
      body,
      headers: { 'content-type': 'application/x-www-form-urlencoded;charset=UTF-8' },
      signal: AbortSignal.timeout(12_000),
    });
  } catch {
    throw new AppError('UPSTREAM', 'The translation service didn’t answer. Try again in a minute.');
  }
  if (!res.ok) throw new AppError('UPSTREAM', 'The translation service is busy. Try again in a minute.');
  const data = (await res.json()) as unknown;
  const list = Array.isArray(data) ? data : [data];
  if (list.length !== texts.length) throw new AppError('UPSTREAM', 'The translation came back incomplete. Try again.');
  // With sl=auto items are [text, lang]; with a fixed source they are strings.
  return list.map((item, i) => (typeof item === 'string' ? item : Array.isArray(item) && typeof item[0] === 'string' ? item[0] : texts[i]!));
}

/** Translates English lines to Gujarati, same order. Empty lines stay empty. */
export async function translateTexts(texts: string[]): Promise<string[]> {
  const out = texts.map((t) => (t.trim() ? '' : t));
  const todo: Array<{ i: number; text: string }> = [];
  texts.forEach((raw, i) => {
    const text = raw.trim();
    if (!text) return;
    const hit = GLOSSARY[text.toLowerCase().replace(/\s+/g, ' ')];
    if (hit) out[i] = hit;
    else todo.push({ i, text: prepare(text) });
  });

  const batches: Array<typeof todo> = [];
  let cur: typeof todo = [];
  let size = 0;
  for (const item of todo) {
    if (cur.length && (size + item.text.length > MAX_BATCH_CHARS || cur.length >= 100)) {
      batches.push(cur);
      cur = [];
      size = 0;
    }
    cur.push(item);
    size += item.text.length;
  }
  if (cur.length) batches.push(cur);

  // A few at a time: fast for a whole invitation, gentle on the endpoint.
  for (let b = 0; b < batches.length; b += 3) {
    const group = batches.slice(b, b + 3);
    const results = await Promise.all(group.map((batch) => googleBatch(batch.map((x) => x.text))));
    group.forEach((batch, gi) => batch.forEach((item, k) => (out[item.i] = tidy(results[gi]![k] ?? item.text))));
  }
  return out;
}
