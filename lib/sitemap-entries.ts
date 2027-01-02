import { COMPARE_PAIRS, CITIES, placesInCity } from "./cities";
import { OWNER_BACKEND } from "./features";
import { loadPlaces, loadBlogPosts, getPlacesByNiche } from "./data";
import { listFaqs, isFaqTranslated, faqTranslatedLangs } from "./faqs";
import { SITE, SUPPORTED_LANGS, withXDefault } from "./i18n";
import { isIndexablePlace } from "./reviews";
import { CITY_SLUGS, NICHE_SLUGS, hasEnoughGuidePlaces, isGuideIndexable } from "./guides";
import { BEST_KINDS, bestSlug, hasEnoughBestPlaces } from "./best";
import { MONTH_SLUGS } from "./seasons";
import { liveCollections } from "./collections";
import { ARTICLE_LANGS, articleLangs, hasArticles, listArticles } from "./articles";
import { cityNicheAlternates, cityNicheCombos, hasCityNiche, CITY_NICHE_LANGS } from "./city-niche";
import type { Lang } from "./types";

type Entry = { path: string; langs?: Record<string, string>; lastmod?: string };

// Only pages that are indexable and canonical to themselves belong here.
// scripts/postbuild-static.mjs checks every entry against the built HTML.
function everyLang(path: string): Record<string, string> {
  return withXDefault(Object.fromEntries(SUPPORTED_LANGS.map((l) => [l, `${SITE.origin}/${l}${path}`])));
}

function pages(lang: Lang): Entry[] {
  const at = (path: string): Entry => ({ path: `/${lang}${path}`, langs: everyLang(path) });
  const out = [
    at("/"), at("/verify/"), at("/trust/"), at("/about/"), at("/contact/"), at("/social/"), at("/w/"), at("/faq/"),
    ...liveCollections().map((c) => at(`/w/${c.slug}/`)),
    ...MONTH_SLUGS.slice(1).map((m) => at(`/thailand-in/${m}/`)),
    ...COMPARE_PAIRS.map(([a, b]) => at(`/compare/${a}-vs-${b}/`)),
    ...listFaqs().filter((f) => isFaqTranslated(f, lang)).map((f) => ({
      path: `/${lang}/faq/${f.slug}/`,
      langs: withXDefault(Object.fromEntries(
        faqTranslatedLangs(f, SUPPORTED_LANGS).map((l) => [l, `${SITE.origin}/${l}/faq/${f.slug}/`]),
      )),
    })),
  ];
  if (hasArticles(lang)) {
    const langs = (slug: string, ls: Lang[]) => withXDefault(Object.fromEntries(ls.map((l) => [l, `${SITE.origin}/${l}/articles/${slug}`])));
    const list = listArticles(lang);
    out.push(
      { path: `/${lang}/articles/`, langs: langs("", ARTICLE_LANGS), lastmod: list.map((a) => a.updated).sort().pop() },
      ...list.map((a) => ({ path: `/${lang}/articles/${a.slug}/`, langs: langs(`${a.slug}/`, articleLangs(a.slug)), lastmod: a.updated })),
    );
  }
  if (lang === "en") {
    out.push({ path: "/en/privacy/" } as Entry, { path: "/en/terms/" } as Entry);
    if (OWNER_BACKEND) out.push({ path: "/for-business/" } as Entry);
  }
  return out;
}

function lists(lang: Lang): Entry[] {
  const at = (path: string): Entry => ({ path: `/${lang}${path}`, langs: everyLang(path) });
  return [
    ...NICHE_SLUGS.flatMap((n) => [
      at(`/c/${n}/`),
      ...(["established", "active"] as const)
        .filter((f) => getPlacesByNiche(n).some((p) => (f === "active" ? p.is_active_recently : p.is_established)))
        .map((f) => at(`/c/${n}/${f}/`)),
    ]),
    ...(CITY_NICHE_LANGS.includes(lang)
      ? cityNicheCombos().map(({ city, niche }) => ({ path: `/${lang}/c/${niche}/${city.slug}/`, langs: cityNicheAlternates(city, niche) }))
      : []),
    ...(lang === "en" ? NICHE_SLUGS.map((n) => ({ path: `/en/c/${n}/all/` })) : []),
    ...CITIES.map((c) => at(`/city/${c.slug}/`)),
    ...CITY_SLUGS.flatMap((c) => NICHE_SLUGS
      .filter((n) => hasEnoughGuidePlaces(c, n) && isGuideIndexable(c, n) && !hasCityNiche(lang, c.slug, n))
      .map((n) => ({ path: `/${lang}/guide/${c.slug}-${n}/`, langs: cityNicheAlternates(CITIES.find((x) => x.slug === c.slug)!, n) }))),
    ...CITIES.flatMap((c) => NICHE_SLUGS.flatMap((n) => BEST_KINDS
      .filter((k) => hasEnoughBestPlaces(c, n, k) && placesInCity(getPlacesByNiche(n), c).length > 0)
      .map((k) => at(`/best/${bestSlug(c, n, k)}/`)))),
  ];
}

function places(lang: Lang): Entry[] {
  return loadPlaces().places.filter(isIndexablePlace).map((p) => {
    const path = `/place/${p.slug}/`;
    return { path: `/${lang}${path}`, langs: everyLang(path) };
  });
}

function blog(): Entry[] {
  return [
    { path: "/ko/blog/" },
    ...loadBlogPosts().filter((p) => p.listed).map((p) => ({ path: `/ko/blog/${p.slug}/`, lastmod: new Date(p.generated_at).toISOString() })),
  ];
}

const KINDS: Record<string, (lang: Lang) => Entry[]> = { pages, lists, places };

export function sitemapFiles(): string[] {
  return [...SUPPORTED_LANGS.flatMap((l) => Object.keys(KINDS).map((k) => `${l}-${k}.xml`)), "ko-blog.xml"];
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const loc = (url: string) => esc(encodeURI(decodeURI(url)));
// When the listings last changed. Build time would tell search engines every
// page changed on every deploy.
const dataDate = () => new Date(loadPlaces().generated_at).toISOString();

export function sitemapXml(file: string): string {
  const [lang, kind] = file.replace(/\.xml$/, "").split("-") as [Lang, string];
  const entries = kind === "blog" ? blog() : KINDS[kind](lang);
  const body = entries.map((e) => {
    const alts = Object.entries(e.langs ?? {})
      .map(([l, u]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${loc(u)}"/>`).join("");
    return `<url><loc>${loc(SITE.origin + e.path)}</loc><lastmod>${e.lastmod ?? dataDate()}</lastmod>${alts}</url>`;
  }).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${body}\n</urlset>\n`;
}

export function sitemapIndexXml(): string {
  const body = sitemapFiles()
    .map((f) => `<sitemap><loc>${SITE.origin}/sitemaps/${f}</loc><lastmod>${dataDate()}</lastmod></sitemap>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</sitemapindex>\n`;
}
