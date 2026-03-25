# BVA Calculator — Webflow Cloud

Webflow Value Consulting revenue uplift projection tool, deployed as an Astro
app on Webflow Cloud.

## Project structure

```
bva-calculator/
├── astro.config.mjs          ← Astro + Cloudflare adapter config
├── webflow.json              ← Tells Webflow Cloud this is an Astro app
├── worker-configuration.d.ts ← Cloudflare env var types
├── package.json
├── tsconfig.json
└── src/
    ├── components/
    │   └── BVACalculator.tsx ← The calculator (React island)
    └── pages/
        └── index.astro       ← Astro page that mounts the calculator
```

## Before you deploy

### 1. Set your mount path

Edit `astro.config.mjs` and set `BASE_PATH` to match the mount path you'll
configure in Webflow Cloud. For example, if your app will live at
`yoursite.webflow.io/bva`, set:

```js
const BASE_PATH = '/bva';
```

Or set the `WEBFLOW_MOUNT_PATH` environment variable instead.

### 2. Set up environment variables

The Zapier webhook URL must **not** be in source code. Add it in the
Webflow Cloud dashboard under your project → environment → Environment Variables:

| Variable name            | Value                                           |
|--------------------------|-------------------------------------------------|
| `PUBLIC_ZAPIER_WEBHOOK`  | `https://hooks.zapier.com/hooks/catch/...`      |

> Variables prefixed with `PUBLIC_` are accessible in client-side code via
> `import.meta.env.PUBLIC_*`. Non-public vars are server-side only.

## Deploying

### First time

```bash
# 1. Authenticate with Webflow (opens browser OAuth)
webflow auth login

# 2. Deploy
webflow cloud deploy
```

### After that

Push to your connected GitHub branch — Webflow Cloud auto-deploys on every push.

Or manually:
```bash
webflow cloud deploy
```

## Local development

```bash
npm install
npm run dev
```

The app will be available at `http://localhost:4321/bva` (or whatever your
BASE_PATH is).

## Changing the default mode

The calculator defaults to B2B mode. To change it, edit `src/pages/index.astro`:

```astro
<BVACalculator defaultMode="b2c" client:load />
```
