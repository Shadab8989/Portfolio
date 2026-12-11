import { getCollection } from 'astro:content';
import type { APIRoute } from 'astro';

// Absolute URLs need SITE_URL (astro.config.mjs); without it the sitemap lists paths only.
export const GET: APIRoute = async ({ site }) => {
  const work = await getCollection('work');
  const paths = ['/', ...work.map((w) => `/work/${w.id}/`)];
  const loc = (p: string) => (site ? new URL(p, site).href : p);
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `  <url><loc>${loc(p)}</loc></url>`).join('\n')}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
};
