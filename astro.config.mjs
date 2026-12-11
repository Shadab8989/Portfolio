// SITE_URL is set at launch (e.g. https://<name>.pages.dev); it turns on canonical, og:url and the sitemap.
import { defineConfig } from 'astro/config';
export default defineConfig({
  site: process.env.SITE_URL || undefined,
  // No CSS minifying: the default minifier folds `animation-timeline` into the `animation` shorthand, which browsers
  // reject, so every scroll-driven animation (reading bar, its packet, reveals, rail) silently died in builds.
  // Costs ~3 KB gzipped. ponytail: turn it back on once the minifier leaves animation-timeline alone.
  vite: { build: { cssMinify: false } },
});
