import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://alsole.de',
  trailingSlash: 'always',
  integrations: [sitemap({ filter: (p) => !/\/(kueche|bestellung)\//.test(p) })],
});
