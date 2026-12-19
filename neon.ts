import { defineConfig } from '@neon/config/v1';

/**
 * Neon backend for Nimantran, applied with `neon deploy` (see README → Deploy).
 *
 * Postgres is always present, so DATABASE_URL is injected into the function.
 * Declaring the bucket makes Neon inject AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY,
 * AWS_ENDPOINT_URL_S3 and AWS_REGION too. The env values below are read from
 * your shell at deploy time.
 */
export default defineConfig({
  buckets: {
    // Photos, videos, music and logos. Public-read so guests' browsers can load them directly.
    media: { access: 'public_read' },
  },
  functions: {
    // The key is the permanent slug: it becomes part of the function URL.
    nimantran: {
      name: 'Nimantran API',
      source: './apps/server/src/entry/neon.ts',
      env: {
        // Your Vercel URL(s), comma-separated, e.g. https://nimantran.vercel.app
        ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS ?? '',
        MEDIA_BUCKET: 'media',
      },
    },
  },
});
