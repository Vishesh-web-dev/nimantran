import { defineConfig } from 'drizzle-kit';
import { loadEnv } from './src/env.js';

loadEnv();

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/db/schema.ts',
  out: './drizzle',
  dbCredentials: {
    url: process.env.DATABASE_URL ?? 'postgresql://nimantran:nimantran@localhost:5435/nimantran',
  },
  strict: true,
  verbose: true,
});
