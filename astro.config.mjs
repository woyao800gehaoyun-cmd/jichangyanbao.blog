import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://jichangyanbao.blog',
  trailingSlash: 'always',
  compressHTML: true,
  integrations: [
    sitemap({
      lastmod: new Date('2026-12-17T00:00:00Z'),
      changefreq: 'weekly',
      priority: 0.7,
      filter: (page) => !page.includes('/404')
    })
  ],
  build: {
    format: 'directory'
  }
});
