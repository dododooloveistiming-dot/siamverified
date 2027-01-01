import Link from "next/link";
import type { Lang, Niche, Place } from "@/lib/types";
import { NICHE_META, nicheName } from "@/lib/types";
import { SITE } from "@/lib/i18n";
import type { CitySlug } from "@/lib/cities";
import { cityNicheCombos, cityNichePlaces } from "@/lib/city-niche";
import { cityNicheCopy, NICHE_NOUN } from "@/lib/city-niche-copy";
import { areaOf, nearestStation } from "@/lib/area";
import { formatHours } from "@/lib/hours";
import { monthYear } from "@/lib/dates";
import AdSlot from "@/components/AdSlot";

const MAX_ROWS = 40;

function hoursOf(p: Place): string {
  return p.opening_hours_json ? formatHours(JSON.parse(p.opening_hours_json)) : "";
}

// /en/c/{niche}/{city}/ — every usable listing for one activity in one city,
// by neighbourhood. English only for now (CITY_NICHE_LANGS).
export default function CityNichePage({ lang, niche, city }: { lang: Lang; niche: Niche; city: CitySlug }) {
  const all = cityNichePlaces(city.slug, niche);
  const noun = NICHE_NOUN[niche]!;
  const table = all.slice(0, MAX_ROWS);
  const copy = cityNicheCopy(city.slug, niche);

  const groups = new Map<string, Place[]>();
  for (const p of all) {
    const a = areaOf(p) ?? "";
    groups.set(a, [...(groups.get(a) ?? []), p]);
  }
  const named = [...groups.entries()].filter(([a]) => a).sort((a, b) => b[1].length - a[1].length);
  const unnamed = groups.get("") ?? [];
  const withHours = all.filter(hoursOf);
  const nearRail = city.slug === "bangkok" ? all.filter((p) => (nearestStation(p)?.meters ?? 9999) <= 500) : [];
  const withSite = all.filter((p) => p.website);
  const hasPrice = table.some((p) => p.price_min_thb > 0);
  const newest = all.map((p) => p.checked_on ?? "").sort().at(-1);
  const checked = newest ? monthYear(newest, lang) : null;
  const url = `${SITE.origin}/${lang}/c/${niche}/${city.slug}/`;
  const topAreas = named.slice(0, 3).map(([a, l]) => `${a} (${l.length})`).join(", ");

  const faqs: Array<{ q: string; a: string }> = [
    ...(topAreas ? [{
      q: `Which part of ${city.label} has the most ${noun.plural}?`,
      a: `Of the ${all.length} we list with an address and phone number, the largest groups are in ${topAreas}. This counts our listings, not every business in the city.`,
    }] : []),
    ...(nearRail.length >= 3 ? [{
      q: `Which ${noun.plural} are close to a BTS or MRT station?`,
      a: `${nearRail.length} of them are within about 500 m of a station in a straight line. ${nearRail.slice(0, 3).map((p) => `${p.name} is about ${nearestStation(p)!.meters} m from ${nearestStation(p)!.name}`).join("; ")}. Walking distance will be longer.`,
    }] : []),
    {
      q: `How much do ${noun.plural} in ${city.label} cost?`,
      a: `We have not confirmed enough current prices to quote a range, so we leave prices blank instead of guessing. Ask for the total in baht, and what it includes, before you ${noun.start}.`,
    },
    ...copy.faqs,
  ];

  const others = cityNicheCombos();

  return (
    <main className="pb-20">
      <div className="mx-auto max-w-5xl px-4 pt-6 sm:pt-10">
        <nav className="text-xs muted">
          <Link href={`/${lang}/`} className="hover:underline">{SITE.name}</Link>
          <span className="mx-2">/</span>
          <Link href={`/${lang}/city/${city.slug}/`} className="hover:underline">{city.label}</Link>
          <span className="mx-2">/</span>
          <span>{nicheName(niche, lang)}</span>
        </nav>
        <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">{noun.title} in {city.label}: {all.length} places by area</h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed">
          Verified Thai lists {all.length} {noun.plural} in {city.label} with an address, phone number and map pin.
          {topAreas ? ` Most are in ${topAreas}.` : ""}
          {checked ? ` Details were collected from Google Maps and the venues' own websites, most recently in ${checked}.` : ""}
          {" "}We have not visited them.
        </p>
        <p className="mt-3 max-w-3xl text-base leading-relaxed">{copy.intro}</p>

        {named.length > 1 && (
          <nav className="mt-6" aria-label="Areas">
            <ul className="flex flex-wrap gap-2 text-sm">
              {named.map(([a, l]) => (
                <li key={a}>
                  <a href={`#${a.toLowerCase().replace(/[^a-z]+/g, "-")}`} className="inline-flex min-h-[40px] items-center rounded-full border border-ink-200 px-4 hover:border-emerald-400 dark:border-ink-700">
                    {a} <span className="ml-1.5 muted">{l.length}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}

        <section className="mt-10">
          <h2 className="text-2xl font-bold tracking-tight">Compare {noun.plural}</h2>
          <p className="mt-1 text-sm muted">
            {table.length < all.length ? `The ${table.length} listings with the most detail; the rest are listed by area below. ` : ""}
            A dash means we could not confirm it.{hasPrice ? "" : " No price here is confirmed yet, so there is no price column."}
          </p>
          <div className="mt-4 overflow-x-auto rounded-xl border border-ink-100 dark:border-ink-800">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-ink-50 dark:bg-ink-800/60">
                <tr>
                  {["Place", "Area", ...(city.slug === "bangkok" ? ["Nearest station"] : []), "Hours", ...(hasPrice ? ["Price"] : []), "Checked"].map((h) => (
                    <th key={h} scope="col" className="px-3 py-2.5 font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.map((p) => {
                  const st = city.slug === "bangkok" ? nearestStation(p) : null;
                  return (
                    <tr key={p.id} className="border-t border-ink-100 align-top dark:border-ink-800">
                      <th scope="row" className="max-w-[220px] px-3 py-2.5 font-semibold">
                        <Link href={`/${lang}/place/${p.slug}/`} className="text-emerald-700 hover:underline dark:text-emerald-400">{p.name}</Link>
                      </th>
                      <td className="px-3 py-2.5">{areaOf(p) ?? "–"}</td>
                      {city.slug === "bangkok" && <td className="px-3 py-2.5">{st ? `${st.name}, ${st.meters} m` : "–"}</td>}
                      <td className="px-3 py-2.5">{hoursOf(p) || "–"}</td>
                      {hasPrice && <td className="px-3 py-2.5">{p.price_min_thb > 0 ? `฿${p.price_min_thb.toLocaleString("en-US")}` : "–"}</td>}
                      <td className="whitespace-nowrap px-3 py-2.5">{p.checked_on ? monthYear(p.checked_on, lang) : "–"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-xs muted">
            {withHours.length} of {all.length} have opening hours and {withSite.length} have a website.
            {city.slug === "bangkok" && <> Station positions: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener" className="underline">OpenStreetMap contributors</a>; distances are straight lines.</>}
          </p>
        </section>

        <AdSlot name="placeEnd" />

        <section className="mt-12">
          <h2 className="text-2xl font-bold tracking-tight">By area</h2>
          {[...named, ...(unnamed.length ? [["Elsewhere or area not stated", unnamed] as [string, Place[]]] : [])].map(([a, l]) => (
            <details key={a} id={a.toLowerCase().replace(/[^a-z]+/g, "-")} open={l.length <= 12} className="scroll-mt-20 border-b border-ink-100 py-1 dark:border-ink-800">
              <summary className="cursor-pointer py-3"><h3 className="inline text-lg font-bold">{a} <span className="text-sm font-normal muted">({l.length})</span></h3></summary>
              <ul className="mt-2 grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
                {l.map((p) => (
                  <li key={p.id}>
                    <Link href={`/${lang}/place/${p.slug}/`} className="block py-2 text-sm hover:underline">{p.name}</Link>
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </section>

        <section className="mt-12 max-w-3xl">
          <h2 className="text-2xl font-bold tracking-tight">Questions</h2>
          <dl className="mt-4 space-y-5">
            {faqs.map((f) => (
              <div key={f.q}>
                <dt className="font-bold">{f.q}</dt>
                <dd className="mt-1 leading-relaxed muted">{f.a}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-sm">
            <Link href={`/${lang}/verify/`} className="font-semibold text-emerald-700 hover:underline dark:text-emerald-400">How to check a place before you pay</Link>
          </p>
        </section>

        <section className="mt-12">
          <h2 className="text-2xl font-bold tracking-tight">Nearby options</h2>
          <ul className="mt-3 flex flex-wrap gap-2 text-sm">
            {others.filter((o) => (o.city.slug === city.slug) !== (o.niche === niche)).map((o) => (
              <li key={`${o.city.slug}-${o.niche}`}>
                <Link href={`/${lang}/c/${o.niche}/${o.city.slug}/`} className="inline-flex min-h-[44px] items-center rounded-xl border border-ink-100 bg-white px-4 font-semibold hover:border-emerald-400 dark:border-ink-800 dark:bg-ink-900">
                  {NICHE_META[o.niche].emoji}&nbsp;{NICHE_NOUN[o.niche]!.title} in {o.city.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([
        {
          "@context": "https://schema.org", "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: SITE.name, item: `${SITE.origin}/${lang}/` },
            { "@type": "ListItem", position: 2, name: city.label, item: `${SITE.origin}/${lang}/city/${city.slug}/` },
            { "@type": "ListItem", position: 3, name: `${noun.title} in ${city.label}`, item: url },
          ],
        },
        {
          "@context": "https://schema.org", "@type": "ItemList", name: `${noun.title} in ${city.label}`, numberOfItems: table.length,
          itemListElement: table.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name, url: `${SITE.origin}/${lang}/place/${p.slug}/` })),
        },
      ]) }} />
    </main>
  );
}
