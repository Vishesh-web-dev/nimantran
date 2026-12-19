# Nimantran

Animated Indian wedding invitation websites. Each couple gets their own site, built from one of five templates, with background music, maps, an RSVP form and a wishes wall. A studio (admin panel) manages everything: names, photos, video, events, music, logo, the template and its colours, and the guest list with a personal link per guest.

| Template | Look | Opening |
| --- | --- | --- |
| **Haveli** | Rajasthani palace, marigolds, indigo and gold | Carved doors swing open with temple bells |
| **Chandni** | Moonlit night, stars and lanterns | Lanterns rise into the night sky |
| **Mangalam** | South Indian temple, kolam, brass and banana leaves | A kolam draws itself, then the lamps light |
| **Noor** | Mughal, jaali screens, emerald and ivory | Jaali screens part to reveal the couple |
| **Gulaab** | Modern floral, roses and blush | A rose blooms open |

## What guests see

- **General link** (`/aarav-diya`): open to anyone, for group chats and social media. Shows public events.
- **Personal link** (`/aarav-diya/k3p9qx`): "Dear Sharma family", their own message, any private events you invited them to (mehendi, haldi…), RSVP limited to the number of people you allowed. Their reply and the first time they opened it show up in the studio.
- Countdown, events with maps, directions and "add to calendar", story, gallery, family, travel and stay info, contacts, RSVP, wishes, music.
- Link previews on WhatsApp and other apps show the couple's names, date, venue and photo.

## Repository

```
packages/shared   Content model (zod), themes, formatting helpers, API types: used by all three apps
apps/server       API: Hono + Drizzle + Postgres. Runs locally on Node and on Neon Functions in production
apps/invite       Guest-facing site (React, GSAP, Lenis). Also the landing page and template demos
apps/admin        Studio (React, Tailwind, TanStack Query), served at /admin
api/og.ts         Vercel function: link-preview tags for WhatsApp, Facebook, Telegram…
neon.ts           Neon backend: the API function and the media bucket
vercel.json       Vercel build, rewrites and caching
```

## Run locally

Needs Node 22+ and Docker.

```bash
npm install
npm run db:up                                   # Postgres 17 on localhost:5435
cp apps/server/.env.example apps/server/.env
cp apps/invite/.env.example apps/invite/.env
cp apps/admin/.env.example apps/admin/.env
npm run db:migrate
npm run db:seed                                 # five demo invitations, one per template (-- --refresh updates them)
npm run admin:create -- admin@nimantran.local shubh-vivah-2027 "Your name"
npm run dev                                     # API :8788, guest site :5173, studio :5174
```

- Landing page: http://localhost:5173
- Template demos: http://localhost:5173/demo/haveli?guest=Sharma%20family (add `&nointro` to skip the opening)
- Seeded invitations: http://localhost:5173/demo-haveli, `/demo-chandni`, `/demo-mangalam`, `/demo-noor`, `/demo-gulaab`
- Studio: http://localhost:5174/admin/

Checks: `npm run typecheck` and `npm test` (the server tests use the `nimantran_test` database that `db:up` creates).

## Deploy

Same split as `sliver`: the API runs as a **Neon Function** next to the database, and the two web apps are one static **Vercel** project.

The Neon project already exists: **nimantran** (`blue-sea-26087168`, AWS Singapore). It is linked in `.neon`, the schema is migrated, and a studio login is in `.admin-credentials.local`. Both files are gitignored.

### 1. Neon: API and media storage

```bash
npx -y neon@latest auth                                      # once; opens the browser
ALLOWED_ORIGINS="https://*.vercel.app" npm run deploy:backend # creates the media bucket and deploys the API
npx -y neon@latest functions get nimantran                   # copy the URL
curl https://<function-url>/health                           # {"ok":true,…}
```

Neon injects `DATABASE_URL` and the storage credentials (`AWS_*`) into the function. Uploads go straight from the browser to the bucket with a signed form, so large videos never pass through the API.

Schema changes later: `npm run db:generate`, then apply with the **unpooled** connection string, which `apps/server/.env.neon` holds:

```bash
set -a; . apps/server/.env.neon; set +a; npm run db:migrate
```

### 2. Vercel: guest site and studio

1. Push the repo to GitHub and import it in Vercel. Keep the **root directory as the repo root**; `vercel.json` sets the rest.
2. Environment variables (Production and Preview), then deploy:

   | Variable | Value |
   | --- | --- |
   | `VITE_API_URL` | the function URL, no trailing slash |
   | `API_URL` | the same URL, for link previews |

   `VITE_*` values are baked in at build time, so redeploy after changing them.
3. Lock the API to your domain and redeploy it:

   ```bash
   ALLOWED_ORIGINS="https://nimantran.vercel.app" npm run deploy:backend
   ```

The studio is at `https://<your-domain>/admin/`. Sign in with the login in `.admin-credentials.local` and change the password under Account.

### Environment variables

| Where | Variable | Purpose |
| --- | --- | --- |
| Neon Function | `DATABASE_URL`, `AWS_*` | injected by Neon |
| Neon Function | `ALLOWED_ORIGINS` | comma-separated browser origins; `https://*.domain` wildcards allowed |
| Neon Function | `MEDIA_BUCKET` | `media` (set in `neon.ts`) |
| Vercel | `VITE_API_URL`, `API_URL` | the function URL |
| Vercel, optional | `VITE_SITE_URL` | custom domain for share tags; defaults to the Vercel production domain |
| local `apps/*/.env` | see each `.env.example` | |

## Sending invitations

In the studio, open an invitation and go to **Guests**:

- Add guests one by one or import a CSV (name, phone, side, group, number of people, events).
- **Send** opens WhatsApp with a ready message and the guest's personal link, and marks the guest as sent. **Message** changes the wording of that message for every guest.
- The general link, a QR code for printed cards, and a CSV export are on the same page.
- **RSVPs** shows who is coming to which event, with headcounts and meal choices; **Overview** shows opens and replies over time.

Edits save automatically into a draft that the preview shows as you type. Guests see changes after **Publish changes**.

## Music

Five built-in tracks (shehnai, santoor, sitar, flute, piano) are in `apps/invite/public/music`, from Pixabay under its content license; see `CREDITS.md` there. Couples can upload their own song instead. Guests hear it after they tap to open the invitation, since browsers block sound before a tap.

## Photos

The demos use Unsplash photos as stand-ins. Replace them in the studio under Photos & story and Names & families. Portrait photos work best for the couple, landscape for the gallery and hero.
