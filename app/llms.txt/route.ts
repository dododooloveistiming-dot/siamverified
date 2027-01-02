import { loadPlaces } from "@/lib/data";
import { isIndexablePlace } from "@/lib/reviews";
import { cityNicheCombos, cityNichePlaces } from "@/lib/city-niche";
import { NICHE_NOUN } from "@/lib/city-niche-copy";
import { SITE } from "@/lib/i18n";
import { listArticles } from "@/lib/articles";

export const dynamic = "force-static";

// Built from the data, so the counts can't go stale the way the old
// hand-written file did.
export function GET() {
  const { places, generated_at } = loadPlaces();
  const n = (x: number) => x.toLocaleString("en-US");
  const o = SITE.origin;
  const body = `# Verified Thai

> Independent directory of activity and wellness businesses in Thailand: spas, Muay Thai gyms, cooking classes, yoga and Pilates studios, diving, wellness and coworking. Each page states which public details were found, which were not, and when they were collected. Businesses cannot pay for position.

- ${n(places.length)} listings; ${n(places.filter(isIndexablePlace).length)} have enough detail to compare
- Most Google details were collected in May 2026; each page shows its own month. Files last rebuilt from data of ${generated_at.slice(0, 10)}
- Languages: English, Korean, Thai, Chinese, Japanese, Arabic, Indonesian, Vietnamese

## What the data does and does not show

- Details come from Google Maps listings, venue websites and public posts on Reddit, Pantip, Naver and YouTube. Most places appear in one or two of these, not all.
- We have not visited the venues and have not checked their licences.
- We hold no confirmed prices unless a page shows one with a date.
- The score (0-100) measures how much public evidence exists. It is not a quality rating.

## Checking a venue

- [How to check a place, a spa licence, and common scams](${o}/en/verify/)
- [How the score works](${o}/en/trust/)

## Guides with sources

${listArticles("en").map((a) => `- [${a.title}](${o}/en/articles/${a.slug}/): ${a.description}`).join("\n")}

## Places by city and activity

${cityNicheCombos().map(({ city, niche }) => `- [${NICHE_NOUN[niche]!.title} in ${city.label}](${o}/en/c/${niche}/${city.slug}/): ${cityNichePlaces(city.slug, niche).length} listings by neighbourhood`).join("\n")}

## Other pages

- [Questions and answers](${o}/en/faq/)
- [Sitemap index](${o}/sitemap.xml)
- [Corrections and contact](${o}/en/contact/)
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
