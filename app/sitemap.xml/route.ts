import { sitemapIndexXml } from "@/lib/sitemap-entries";

export const dynamic = "force-static";

export function GET() {
  return new Response(sitemapIndexXml(), { headers: { "Content-Type": "application/xml" } });
}
