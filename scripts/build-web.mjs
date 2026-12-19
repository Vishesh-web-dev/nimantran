// Builds both web apps into one static site for Vercel:
//   dist/          guest site (apps/invite): /, /:slug, /:slug/:code, /demo/:theme, /preview
//   dist/admin/    admin studio (apps/admin, built with base /admin/)
import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const run = (cmd) => execSync(cmd, { cwd: root, stdio: 'inherit', env: process.env });

if (!process.env.VITE_API_URL) {
  console.warn('\n⚠  VITE_API_URL is not set: the site will call http://localhost:8788. Set it to your Neon Function URL.\n');
}

run('npm run build -w @nimantran/invite');
run('npm run build -w @nimantran/admin');

const out = resolve(root, 'dist');
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(resolve(root, 'apps/invite/dist'), out, { recursive: true });
cpSync(resolve(root, 'apps/admin/dist'), resolve(out, 'admin'), { recursive: true });
if (!existsSync(resolve(out, 'index.html')) || !existsSync(resolve(out, 'admin/index.html'))) {
  throw new Error('build-web: an index.html is missing from dist/');
}
console.log('\n✓ dist/ ready: guest site at /, studio at /admin/');
