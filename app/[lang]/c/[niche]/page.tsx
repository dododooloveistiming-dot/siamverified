import type { Metadata } from "next";
import { metaSentences } from "@/lib/meta-text";
import Link from "next/link";
import { cityNicheCombos } from "@/lib/city-niche";
import { notFound } from "next/navigation";
import { loadPlaces, getPlacesByNiche, loadCommunity, toPlaceCard } from "@/lib/data";
import { SITE, SUPPORTED_LANGS, T, t, tf, withXDefault, resolveCategoryStrings } from "@/lib/i18n";
import type { Lang, Niche } from "@/lib/types";
import { NICHE_META, nicheName, nicheTagline } from "@/lib/types";
import CategoryClient from "@/components/CategoryClient";
import { cityFacets, filterFacets, initialCards } from "@/lib/cards";
import CategoryDiscovery from "@/components/CategoryDiscovery";
import SafeImg from "@/components/SafeImg";
import { genericOgImage } from "@/lib/og";

const NICHES: Niche[] = [
  "muay-thai", "yoga-pilates", "wellness", "cooking", "diving", "spa", "coworking",
];

export const dynamic = "force-static";

export function generateStaticParams() {
  const params: Array<{ lang: Lang; niche: Niche }> = [];
  for (const lang of SUPPORTED_LANGS) {
    for (const niche of NICHES) {
      params.push({ lang, niche });
    }
  }
  return params;
}

export async function generateMetadata({ params }: { params: { lang: Lang; niche: Niche } }): Promise<Metadata> {
  const { lang, niche } = params;
  if (!NICHES.includes(niche)) return {};
  const url = `${SITE.origin}/${lang}/c/${niche}/`;
  const title = `${nicheName(niche, lang)} — ${SITE.name}`;
  const description = metaSentences(`${nicheTagline(niche, lang)}. ${t("g_sub", lang)}`);
  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: withXDefault(Object.fromEntries(SUPPORTED_LANGS.map((l) => [l, `${SITE.origin}/${l}/c/${niche}/`]))),
    },
    openGraph: {
      title,
      description,
      url,
      images: genericOgImage(title, description, NICHE_META[niche].emoji),
    },
  };
}

export default function CategoryPage({ params }: { params: { lang: Lang; niche: Niche } }) {
  const { lang, niche } = params;
  if (!NICHES.includes(niche)) notFound();

  // CategoryDiscovery/CategoryClient are large card grids ("use client" for
  // the latter) — pass the slim PlaceCard projection, not full Place[]
  // (reviews_sample/photos_sample/etc bloated the RSC payload; spa alone
  // was 4.5MB+ for ~2,000 places).
  //
  // Slimming to PlaceCard wasn't enough on its own: 2,000 of them still
  // serialized to 1.5MB of flight payload to render 30 cards. CategoryClient
  // now takes only the first page and fetches the rest from
  // /api/cards/c/[niche]/ when the reader filters. `places` stays whole here
  // - it's server-side work that never crosses the wire.
  const places = getPlacesByNiche(niche).map(toPlaceCard);
  const community = loadCommunity(niche);
  const meta = NICHE_META[niche];

  const heroPlace = places.find((p) => p.top_photo_url) ?? places[0];

  // Stats for the AEO Q&A section — answers reference real venues + numbers
  // so LLMs and "People also ask" snippets cite us instead of paraphrasing.
  const nName = nicheName(niche, lang);
  const oldest = [...places]
    .filter((p) => p.founding_year)
    .sort((a, b) => (a.founding_year! - b.founding_year!))[0];
  const topThree = [...places].sort((a, b) => b.trust_score - a.trust_score).slice(0, 3);
  const topRanked = [...places].sort((a, b) => b.trust_score - a.trust_score).slice(0, 20);
  const activeCount = places.filter((p) => p.is_active_recently).length;
  const veteranCount = places.filter((p) => p.is_veteran).length;
  const koCount = places.filter((p) => p.languages?.ko).length;
  const koTop = [...places]
    .filter((p) => p.languages?.ko)
    .sort((a, b) => b.trust_score - a.trust_score)
    .slice(0, 2);

  const aeoFaqs: Array<{ q: string; a: string }> = [];
  if (topThree.length >= 3) {
    aeoFaqs.push({
      q: `What are the highest-trust ${nName} in Thailand right now?`,
      a: `By our cross-source trust score (Google, Reddit, Naver, Pantip, YouTube, website age), the top three are ${topThree.map((p, i) => `${i + 1}. ${p.name}${p.city ? ` (${p.city})` : ""}`).join(", ")}. Rankings update with each scrape — no paid placement.`,
    });
  }
  if (oldest && oldest.founding_year) {
    aeoFaqs.push({
      q: `What's the most established ${nName} venue in Thailand?`,
      a: `Based on archive.org snapshots, ${oldest.name}${oldest.city ? ` in ${oldest.city}` : ""} has the earliest documented web presence among our ${places.length.toLocaleString("en-US")} ${nName} listings — first captured in ${oldest.founding_year}, ${new Date().getFullYear() - oldest.founding_year}+ years ago.`,
    });
  }
  if (veteranCount > 0) {
    aeoFaqs.push({
      q: `How many ${nName} venues have been operating 10+ years?`,
      a: `${veteranCount.toLocaleString("en-US")} of our ${places.length.toLocaleString("en-US")} ${nName} listings have an archive.org footprint of 10+ years — see the full list at /${lang}/c/${niche}/established/.`,
    });
  }
  if (activeCount > 0) {
    aeoFaqs.push({
      q: `Which ${nName} venues are still active today?`,
      a: `${activeCount.toLocaleString("en-US")} venues had at least one Google review in the last 90 days — see /${lang}/c/${niche}/active/ for the filtered list. A recent review is a sign of activity, not proof that a place is open today.`,
    });
  }
  if (koCount > 0 && koTop.length > 0) {
    aeoFaqs.push({
      q: `Which ${nName} are Korean-friendly?`,
      a: `${koCount.toLocaleString("en-US")} ${nName} venues are marked Korean-friendly because Korean-language posts or pages mention them. Ask the venue whether staff speak Korean. Top: ${koTop.map((p) => p.name).join(", ")}.`,
    });
  }
  aeoFaqs.push({
    q: `How is Verified Thai different from Klook, Tripadvisor, or Google Maps?`,
    a: `We don't accept paid placement and we don't take booking commissions for direct inquiries (Klook ~20-25%, Tripadvisor 12-15%). Our trust score adds up public evidence from up to six sources (Google Maps, Reddit, Naver, Pantip, YouTube and the venue's own website), and each place page lists what we could not confirm.`,
  });

  return (
    <main className="pb-20">
      {/* HERO — niche page hero with photo */}
      <section className="relative isolate overflow-hidden">
        <div className="absolute inset-0">
          <SafeImg
            src={heroPlace?.top_photo_url}
            alt={nicheName(niche, lang)}
            niche={niche}
            size="xl"
            className="h-full w-full object-cover"
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/15" />
        </div>

        <div className="relative mx-auto max-w-6xl px-4 pt-12 pb-10 sm:pt-16 sm:pb-12">
          <nav className="text-xs text-white/80">
            <Link href={`/${lang}/`} className="hover:underline">{SITE.name}</Link>
            <span className="mx-2">/</span>
            <span>{nicheName(niche, lang)}</span>
          </nav>
          <div className="mt-16 sm:mt-20">
            <div className="text-5xl sm:text-6xl">{meta.emoji}</div>
            <h1 className="mt-3 text-3xl font-black tracking-tight text-white sm:text-5xl md:text-6xl">
              {nicheName(niche, lang)}
            </h1>
            <p className="mt-3 max-w-2xl text-base text-white/90 sm:text-lg">
              {nicheTagline(niche, lang)}
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm ring-1 ring-white/30">
              <span>{tf("city_badge_verified", lang, { n: places.length.toLocaleString("en-US") })}</span>
              <span>·</span>
              <span>{t("cb_checked_short", lang)}</span>
              <span>·</span>
              <span>{t("hp_cmp_indep_us", lang)}</span>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4">

      {places.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-dashed border-ink-200 bg-white p-8 text-center dark:border-ink-700 dark:bg-ink-900">
          <p className="text-lg font-bold">{t("coming_soon", lang)}</p>
          <p className="mt-2 text-sm muted">{t("coming_soon_msg", lang)}</p>
        </div>
      ) : (
        <>
          {/* DISCOVERY — visual entry points (featured, by city, top rated, ko-friendly, bookable) */}
          <CategoryDiscovery places={places} lang={lang} niche={niche} />

          {/* Plain links, so every listing is reachable without the "Load more" button. */}
          {lang === "en" && (
            <nav className="mt-12" aria-label="By city">
              <ul className="flex flex-wrap gap-2 text-sm">
                {cityNicheCombos().filter((c) => c.niche === niche).map(({ city }) => (
                  <li key={city.slug}>
                    <Link href={`/en/c/${niche}/${city.slug}/`} className="inline-flex min-h-[44px] items-center rounded-xl border border-ink-200 px-4 font-semibold hover:border-emerald-400 dark:border-ink-700">
                      {nicheName(niche, lang)} in {city.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href={`/en/c/${niche}/all/`} className="inline-flex min-h-[44px] items-center rounded-xl border border-ink-200 px-4 font-semibold hover:border-emerald-400 dark:border-ink-700">
                    Full list by city
                  </Link>
                </li>
              </ul>
            </nav>
          )}

          {/* BROWSE ALL — filterable grid */}
          <section className="mt-16 border-t border-ink-100 pt-10 dark:border-ink-800">
            <div className="text-xs font-black uppercase tracking-[0.15em] text-emerald-700 dark:text-emerald-400">
              BROWSE ALL
            </div>
            <h2 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">
              {lang === "ko"
                ? `${nicheName(niche, lang)} 전체 ${places.length.toLocaleString("en-US")}곳`
                : `All ${places.length.toLocaleString("en-US")} ${nicheName(niche, lang)} places`}
            </h2>
            <p className="mt-1 text-sm muted">
              {lang === "ko"
                ? "필터로 원하는 조건 좁히기"
                : "Filter and sort to find your perfect match"}
            </p>
            <CategoryClient
              initial={initialCards(places)}
              total={places.length}
              cityFacets={cityFacets(places)}
              facets={filterFacets(places)}
              cardsUrl={`/api/cards/c/${niche}`}
              lang={lang}
              niche={niche}
              strings={resolveCategoryStrings(lang)}
            />
          </section>
        </>
      )}

        {/* COMMUNITY DISCUSSIONS — niche-level Reddit + Pantip + Naver */}
        {community && (community.top_reddit.length + community.top_pantip.length + community.top_naver.length > 0) && (
          <section className="mt-16">
            <div className="mb-3 flex items-end justify-between">
              <h2 className="text-2xl font-bold tracking-tight">{t("community_discussions", lang)}</h2>
              <span className="text-xs muted">
                {(community.counts.reddit + community.counts.pantip + community.counts.naver).toLocaleString("en-US")} {t("threads_scanned", lang)}
              </span>
            </div>
            <p className="mb-6 max-w-2xl text-sm muted">{t("community_blurb", lang)}</p>

            {community.top_reddit.length > 0 && (
              <div className="mb-8">
                <h3 className="mb-3 inline-flex items-center gap-2 text-base font-bold">
                  <span>💬</span> Reddit <span className="text-xs font-normal muted">({community.counts.reddit.toLocaleString("en-US")} threads)</span>
                </h3>
                <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {community.top_reddit.slice(0, 8).map((t, i) => (
                    <li key={`r-${i}`}>
                      <a href={t.url} target="_blank" rel="nofollow noopener" className="block rounded-xl border border-ink-100 bg-white p-3 transition hover:border-orange-400 hover:shadow dark:border-ink-800 dark:bg-ink-900">
                        <div className="text-xs muted">
                          r/{t.subreddit || "all"} {t.score ? `· ${t.score}↑` : ""} {t.comments ? `· ${t.comments} comments` : ""}
                        </div>
                        <div className="mt-1 line-clamp-2 text-sm font-medium leading-snug">{t.title}</div>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {community.top_pantip.length > 0 && (
              <div className="mb-8">
                <h3 className="mb-3 inline-flex items-center gap-2 text-base font-bold">
                  <span>🇹🇭</span> Pantip <span className="text-xs font-normal muted">({community.counts.pantip.toLocaleString("en-US")} threads)</span>
                </h3>
                <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {community.top_pantip.slice(0, 6).map((t, i) => (
                    <li key={`p-${i}`}>
                      <a href={t.url} target="_blank" rel="nofollow noopener" className="block rounded-xl border border-ink-100 bg-white p-3 transition hover:border-fuchsia-400 hover:shadow dark:border-ink-800 dark:bg-ink-900">
                        <div className="text-xs muted">
                          Pantip {t.score ? `· ${t.score}♥` : ""} {t.comments ? `· ${t.comments} replies` : ""}
                        </div>
                        <div className="mt-1 line-clamp-2 text-sm font-medium leading-snug">{t.title}</div>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {community.top_naver.length > 0 && (
              <div>
                <h3 className="mb-3 inline-flex items-center gap-2 text-base font-bold">
                  <span>🇰🇷</span> Naver Blog <span className="text-xs font-normal muted">({community.counts.naver.toLocaleString("en-US")} posts)</span>
                </h3>
                <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {community.top_naver.slice(0, 6).map((t, i) => (
                    <li key={`n-${i}`}>
                      <a href={t.url} target="_blank" rel="nofollow noopener" className="block rounded-xl border border-ink-100 bg-white p-3 transition hover:border-emerald-400 hover:shadow dark:border-ink-800 dark:bg-ink-900">
                        <div className="text-xs muted">
                          Naver {t.date ? `· ${t.date}` : ""}
                        </div>
                        <div className="mt-1 line-clamp-2 text-sm font-medium leading-snug">{t.title}</div>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}

      {aeoFaqs.length > 0 && (
        <section className="mt-16 border-t border-ink-100 pt-10 dark:border-ink-800">
          <div className="text-xs font-black uppercase tracking-[0.15em] text-emerald-700 dark:text-emerald-400">
            QUESTIONS
          </div>
          <h2 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">
            About {nicheName(niche, lang)} in Thailand
          </h2>
          <p className="mt-1 text-sm muted">
            Answers are counted from our listings.
          </p>
          <dl className="mt-6 space-y-4">
            {aeoFaqs.map((f, i) => (
              <div key={i} className="rounded-2xl border border-ink-100 bg-white p-5 dark:border-ink-800 dark:bg-ink-900">
                <dt className="text-base font-bold leading-snug">{f.q}</dt>
                <dd className="mt-2 text-sm leading-relaxed muted">{f.a}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <div className="mt-10 text-xs muted">
        <Link href={`/${lang}/`} className="hover:underline">← {t("back_to_all", lang)}</Link>
      </div>
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: SITE.name, item: `${SITE.origin}/${lang}/` },
              { "@type": "ListItem", position: 2, name: nName, item: `${SITE.origin}/${lang}/c/${niche}/` },
            ],
          }),
        }}
      />
      {topRanked.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "ItemList",
              name: `${nName} — ${SITE.name}`,
              itemListOrder: "https://schema.org/ItemListOrderDescending",
              numberOfItems: places.length,
              itemListElement: topRanked.map((p, i) => ({
                "@type": "ListItem",
                position: i + 1,
                url: `${SITE.origin}/${lang}/place/${p.slug}/`,
                name: p.name,
              })),
            }),
          }}
        />
      )}
    </main>
  );
}
