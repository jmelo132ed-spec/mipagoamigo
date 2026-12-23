// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import { mpaDevApiPlugin } from './scripts/mpa/vite-dev-api.mjs';

// https://astro.build/config
export default defineConfig({
  site: process.env.PUBLIC_SITE_URL || undefined,
  server: {
    host: "127.0.0.1",
    port: 4317,
  },
  preview: {
    host: true,
    port: Number(process.env.PORT) || 4317,
  },
  vite: {
    plugins: [tailwindcss(), mpaDevApiPlugin()],
  },
});