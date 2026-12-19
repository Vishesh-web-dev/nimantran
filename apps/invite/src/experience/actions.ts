import type { ExperienceActions } from './context';
import { sendRsvp, sendWish } from '../lib/api';

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Demo and editor preview: nothing is saved, but everything responds. */
export const simulatedActions: ExperienceActions = {
  async rsvp(body) {
    await wait(700);
    return { attending: body.attending, guestCount: body.attending === 'no' ? 0 : (body.guestCount ?? 1) };
  },
  async wish(body) {
    await wait(500);
    return { id: crypto.randomUUID(), name: body.name, message: body.message, createdAt: new Date().toISOString() };
  },
};

export function liveActions(slug: string, code?: string): ExperienceActions {
  return {
    async rsvp(body) {
      const res = await sendRsvp(slug, { ...body, code });
      return { attending: res.attending, guestCount: res.guestCount };
    },
    async wish(body) {
      const res = await sendWish(slug, { ...body, code });
      return res.wish;
    },
  };
}
