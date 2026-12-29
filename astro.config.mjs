import node from '@astrojs/node';
import react from '@astrojs/react';
import vercel from '@astrojs/vercel';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig, envField } from 'astro/config';

const onVercel = Boolean(process.env.VERCEL);
const optional = () => envField.string({ context: 'server', access: 'secret', optional: true });

export default defineConfig({
  output: 'server',
  adapter: onVercel ? vercel() : node({ mode: 'standalone' }),
  integrations: [react()],
  devToolbar: { enabled: false },
  env: { schema: { DATABASE_URL: optional(), BETTER_AUTH_SECRET: optional(), PUBLIC_SITE_URL: optional(), ADMIN_EMAIL: optional(), ADMIN_PASSWORD: optional() } },
  vite: { plugins: [tailwindcss()] },
});
