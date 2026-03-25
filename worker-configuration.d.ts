// Add any Webflow Cloud environment variable types here.
// These correspond to variables set in the Webflow Cloud dashboard
// under your project's Environment Variables tab.

interface CloudflareEnv {
  // The Zapier webhook URL — set this in Webflow Cloud env vars,
  // NOT in source code. In Astro, access via import.meta.env.PUBLIC_ZAPIER_WEBHOOK
  PUBLIC_ZAPIER_WEBHOOK?: string;
}
