/**
 * Link previews for WhatsApp, Facebook, Telegram, X…
 *
 * Crawlers don't run JavaScript, so vercel.json rewrites requests from their
 * user agents for /:slug and /:slug/:code here. We answer with the
 * invitation's title, description and photo as Open Graph tags. People never
 * see this page; their browsers get the normal app.
 */

const RESERVED = new Set(['admin', 'api', 'demo', 'preview', 'assets', 'music', 'og', 'favicon.svg']);

interface Meta {
  title: string;
  description: string;
  image: string | null;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const FALLBACK: Meta = {
  title: 'Nimantran · Wedding invitations that open like a celebration',
  description: 'Animated wedding invitation websites with RSVPs, maps, music and personal links for every guest.',
  image: null,
};

async function loadMeta(slug: string): Promise<Meta> {
  const api = (process.env.API_URL || process.env.VITE_API_URL || '').replace(/\/+$/, '');
  if (!api || !slug || RESERVED.has(slug)) return FALLBACK;
  try {
    const res = await fetch(`${api}/api/public/invitations/${encodeURIComponent(slug)}/meta`, { signal: AbortSignal.timeout(4000) });
    if (!res.ok) return FALLBACK;
    return (await res.json()) as Meta;
  } catch {
    return FALLBACK;
  }
}

async function handle(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const slug = url.searchParams.get('slug') ?? '';
  const code = url.searchParams.get('code') ?? '';
  const meta = await loadMeta(slug);
  const page = `${url.origin}/${slug}${code ? `/${code}` : ''}`;
  const image = meta.image || `${url.origin}/og-default.jpg`;
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(meta.title)}</title>
<meta name="description" content="${esc(meta.description)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Nimantran">
<meta property="og:title" content="${esc(meta.title)}">
<meta property="og:description" content="${esc(meta.description)}">
<meta property="og:url" content="${esc(page)}">
<meta property="og:image" content="${esc(image)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(meta.title)}">
<meta name="twitter:description" content="${esc(meta.description)}">
<meta name="twitter:image" content="${esc(image)}">
<link rel="canonical" href="${esc(page)}">
</head>
<body><p><a href="${esc(page)}">${esc(meta.title)}</a></p></body>
</html>`;
  return new Response(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, s-maxage=600, stale-while-revalidate=86400',
    },
  });
}

export default { fetch: handle };
