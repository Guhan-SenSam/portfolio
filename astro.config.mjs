import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

export default defineConfig({
  output: 'static',
  outDir: 'dist',
  build: { format: 'file' },
  trailingSlash: 'never',
  integrations: [react()],
  server: { host: process.env.HOST ?? '127.0.0.1', port: 4321 },
  vite: { server: { allowedHosts: process.env.ALLOWED_HOST ? [process.env.ALLOWED_HOST] : [] } },
});
