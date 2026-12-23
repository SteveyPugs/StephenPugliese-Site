import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
export default defineConfig({
  site: process.env.SITE_URL || 'https://www.stephenpugliese.com',
  base: process.env.SITE_BASE || '/',
  vite: { plugins: [tailwindcss()] },
});
