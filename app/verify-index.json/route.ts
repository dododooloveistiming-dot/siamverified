import fs from "node:fs";
import path from "node:path";
import { loadPlaces } from "@/lib/data";

export const dynamic = "force-static";

// handles.json holds the scores as scraped. The pages add signals to them in
// loadPlaces(), so the lookup gets the same final score and source count the place page shows.
export function GET() {
  const index = JSON.parse(fs.readFileSync(path.join(process.cwd(), "public", "data", "handles.json"), "utf-8"));
  const places = new Map(loadPlaces().places.map((p) => [p.slug, p]));
  for (const row of index.p) {
    const p = places.get(row[0]);
    if (!p) continue;
    row[4] = Math.round(p.trust_score);
    // Both listings of one venue lead to its main page.
    const main = p.duplicate_of ? places.get(p.duplicate_of) : undefined;
    if (main) [row[0], row[3], row[5]] = [main.slug, main.niche, main.rating ?? 0];
    row[7] = Object.values((main ?? p).source_badges).filter((n) => Number(n) > 0).length;
  }
  return new Response(JSON.stringify(index), { headers: { "Content-Type": "application/json" } });
}
