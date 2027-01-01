import { sitemapFiles, sitemapXml } from "@/lib/sitemap-entries";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return sitemapFiles().map((file) => ({ file }));
}

export function GET(_: Request, { params }: { params: { file: string } }) {
  return new Response(sitemapXml(params.file), { headers: { "Content-Type": "application/xml" } });
}
