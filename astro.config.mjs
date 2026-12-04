// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

// The canonical origin. Used for canonical links, OpenGraph, robots.txt and the sitemap.
const SITE = 'https://dmv.adatepe.dev';

export default defineConfig({
  site: SITE,
  trailingSlash: 'always',
  build: {
    format: 'directory',
    inlineStylesheets: 'always',
  },
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'hover',
  },
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Overpass Variable',
      cssVariable: '--font-overpass',
      fallbacks: ['ui-sans-serif', 'system-ui', 'sans-serif'],
      options: {
        variants: [
          {
            src: ['@fontsource-variable/overpass/files/overpass-latin-wght-normal.woff2'],
            weight: '100 900',
            style: 'normal',
            display: 'swap',
          },
        ],
      },
    },
  ],
  devToolbar: { enabled: false },
});
