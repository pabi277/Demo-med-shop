import { cloudflare } from '@cloudflare/vite-plugin';
import { defineConfig } from 'vite';

const localPreviewVars =
  process.env.NODE_ENV === 'development'
    ? {
        DEMO_MODE: 'true',
        ENVIRONMENT: 'preview',
        APP_NAME: 'Bhunia Medical',
      }
    : undefined;

export default defineConfig({
  plugins: [
    cloudflare({
      config: localPreviewVars ? { vars: localPreviewVars } : undefined,
    }),
  ],
  server: {
    host: '0.0.0.0',
    allowedHosts: true,
  },
  preview: {
    host: '0.0.0.0',
    allowedHosts: true,
  },
});
