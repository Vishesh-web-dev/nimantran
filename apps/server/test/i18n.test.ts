import { describe, expect, it } from 'vitest';
import { demoContent, localizeContent, mergeTranslations, missingTranslations, normalizeContent, translatableFields } from '@nimantran/shared';

const base = () =>
  normalizeContent({
    couple: { groom: { name: 'Kabir', fullName: 'Kabir Malhotra' }, bride: { name: 'Meera' }, joiner: 'weds' },
    events: [{ id: 'e1', name: 'Haldi', venueName: 'Raas Haveli' }, { id: 'e2', name: 'Haldi' }],
    hero: { kicker: 'પરિવારના આશીર્વાદ સાથે' },
  });

describe('translation memory', () => {
  it('lists each English line once and skips text already in Gujarati', () => {
    const c = base();
    expect(missingTranslations(c)).toEqual(['Kabir', 'Kabir Malhotra', 'Meera', 'weds', 'Haldi', 'Raas Haveli']);
    expect(translatableFields(c).some((f) => f.path.join('.') === 'hero.kicker')).toBe(false);
  });

  it('applies translations everywhere the same words appear, and leaves missing ones in English', () => {
    const c = base();
    c.i18n.gu = { Haldi: { text: 'હલ્દી' }, Kabir: { text: 'કબીર' } };
    const gu = localizeContent(c, 'gu');
    expect(gu.events.map((e) => e.name)).toEqual(['હલ્દી', 'હલ્દી']);
    expect(gu.couple.groom.name).toBe('કબીર');
    expect(gu.couple.bride.name).toBe('Meera');
    expect(c.events[0]!.name).toBe('Haldi'); // the original is untouched
    expect(localizeContent(c, 'en')).toBe(c);
  });

  it('keeps hand-written lines, refreshes automatic ones and drops lines no longer used', () => {
    const c = base();
    c.i18n.gu = { Kabir: { text: 'કબીરભાઈ', manual: true }, Meera: { text: 'old' }, Gone: { text: 'x' } };
    const next = mergeTranslations(c, { Kabir: 'કબીર', Meera: 'મીરા', Haldi: 'હલ્દી' });
    expect(next.Kabir).toEqual({ text: 'કબીરભાઈ', manual: true });
    expect(next.Meera).toEqual({ text: 'મીરા' });
    expect(next.Haldi).toEqual({ text: 'હલ્દી' });
    expect(next.Gone).toBeUndefined();
  });

  it('ships every sample invitation fully translated', () => {
    for (const theme of ['haveli', 'chandni', 'mangalam', 'noor', 'gulaab'] as const) {
      expect(missingTranslations(demoContent(theme))).toEqual([]);
    }
  });
});
