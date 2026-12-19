import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

/** Absolute site URL for link-preview tags: VITE_SITE_URL, else Vercel's production domain. */
function siteUrl(): string {
  const explicit = process.env.VITE_SITE_URL?.replace(/\/+$/, '');
  if (explicit) return explicit;
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return vercel ? `https://${vercel}` : '';
}

/** Crawlers need absolute og:image URLs; drop the tags when the URL is unknown (local builds). */
const socialTags = (): Plugin => ({
  name: 'nimantran-social-tags',
  transformIndexHtml(html) {
    const url = siteUrl();
    return url ? html.replaceAll('__SITE_URL__', url) : html.replace(/\s*<meta[^>]*__SITE_URL__[^>]*>/g, '');
  },
});

export default defineConfig({
  plugins: [react(), socialTags()],
  server: { port: 5173, strictPort: true, host: true },
  build: {
    target: 'es2022',
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/gsap') || id.includes('node_modules/@gsap') || id.includes('node_modules/lenis')) return 'motion';
          if (id.includes('node_modules/react') || id.includes('node_modules/scheduler')) return 'react';
          return undefined;
        },
      },
    },
  },
});
