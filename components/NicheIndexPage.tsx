import Link from "next/link";
import type { Lang, Niche, Place } from "@/lib/types";
import { nicheName } from "@/lib/types";
import { SITE } from "@/lib/i18n";
import { getPlacesByNiche } from "@/lib/data";
import { isIndexablePlace } from "@/lib/reviews";
import { areaOf } from "@/lib/area";

// /en/c/{niche}/all/ — plain links to every listing worth indexing. The
// category grid shows 40 and loads the rest with a button crawlers don't press.
export default function NicheIndexPage({ lang, niche }: { lang: Lang; niche: Niche }) {
  const places = getPlacesByNiche(niche).filter(isIndexablePlace);
  const byCity = new Map<string, Place[]>();
  for (const p of places) {
    const c = p.city || "Elsewhere in Thailand";
    byCity.set(c, [...(byCity.get(c) ?? []), p]);
  }
  const cities = [...byCity.entries()].sort((a, b) => b[1].length - a[1].length);
  return (
    <main className="mx-auto max-w-5xl px-4 pb-20 pt-6 sm:pt-10">
      <nav className="text-xs muted">
        <Link href={`/${lang}/`} className="hover:underline">{SITE.name}</Link>
        <span className="mx-2">/</span>
        <Link href={`/${lang}/c/${niche}/`} className="hover:underline">{nicheName(niche, lang)}</Link>
      </nav>
      <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">{nicheName(niche, lang)} in Thailand by city</h1>
      <p className="mt-3 max-w-3xl leading-relaxed">
        {places.length} listings that have enough confirmed detail to compare. Listings with only a name and a pin are left out here; the category page search still finds them.
      </p>
      {cities.map(([c, l]) => (
        <section key={c} className="mt-8">
          <h2 className="text-xl font-bold">{c} <span className="text-sm font-normal muted">({l.length})</span></h2>
          <ul className="mt-2 grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
            {l.sort((a, b) => a.name.localeCompare(b.name)).map((p) => (
              <li key={p.id}>
                <Link href={`/${lang}/place/${p.slug}/`} className="block py-2 text-sm hover:underline">
                  {p.name}{areaOf(p) ? <span className="muted"> · {areaOf(p)}</span> : null}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
