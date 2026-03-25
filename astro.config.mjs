import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import cloudflare from '@astrojs/cloudflare';

// Set this to match your Webflow Cloud environment mount path
// e.g. if your app lives at yoursite.webflow.io/bva, set base: '/bva'
const BASE_PATH = process.env.WEBFLOW_MOUNT_PATH || '/bva';

export default defineConfig({
  output: 'server',
  adapter: cloudflare(),
  integrations: [react()],
  base: BASE_PATH,
});
