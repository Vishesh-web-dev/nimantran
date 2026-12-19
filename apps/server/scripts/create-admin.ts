/**
 * Creates (or resets the password of) an admin account.
 *
 *   npm run admin:create -- you@example.com 'a-strong-password' "Your Name"
 *
 * Against Neon, set DATABASE_URL to the direct (unpooled) connection string.
 */
import { loadEnv } from '../src/env.js';
import { createDatabase } from '../src/db/client.js';
import { upsertAdmin } from '../src/services/auth.js';

loadEnv();
const [email, password, name = ''] = process.argv.slice(2);
if (!email || !password) {
  console.error('Usage: npm run admin:create -- <email> <password> [name]');
  process.exit(1);
}
if (password.length < 8) {
  console.error('Use a password of at least 8 characters.');
  process.exit(1);
}
const url = process.env.DATABASE_URL;
if (!url) {
  console.error('DATABASE_URL is not set.');
  process.exit(1);
}
const { db, pool } = createDatabase(url, 1);
try {
  const admin = await upsertAdmin(db, email, password, name);
  console.log(`Admin ready: ${admin.email}`);
} finally {
  await pool.end();
}
