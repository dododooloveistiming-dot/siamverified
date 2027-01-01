/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export, served by Cloudflare Workers static assets (wrangler.jsonc).
  // Static requests there are free and unmetered; the previous serverless
  // hosting was suspended twice. See lib/features.ts for what is switched off.
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
  experimental: { typedRoutes: false },
};

export default nextConfig;
