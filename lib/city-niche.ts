import type { Lang, Niche, Place } from "./types";
import { CITIES, type CitySlug, placesInCity } from "./cities";
import { getPlacesByNiche } from "./data";
import { isIndexablePlace, isMisfiled } from "./reviews";
import { hasEnoughGuidePlaces } from "./guides";
import { SITE, SUPPORTED_LANGS, withXDefault } from "./i18n";

// /{lang}/c/{niche}/{city}/ — English first. Add a language here once the
// English pages show results in Search Console.
export const CITY_NICHE_LANGS: Lang[] = ["en"];
export const CITY_NICHE_CITIES = ["bangkok", "phuket", "chiang-mai", "pattaya"];
export const CITY_NICHES: Niche[] = ["spa", "muay-thai", "cooking", "yoga-pilates"];
export const MIN_CITY_NICHE_PLACES = 8;

const cache = new Map<string, Place[]>();

/** Listings a visitor can act on: address, phone and pin, filed correctly, once each. */
export function cityNichePlaces(citySlug: string, niche: Niche): Place[] {
  const key = `${citySlug}/${niche}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const city = CITIES.find((c) => c.slug === citySlug);
  const list = !city ? [] : placesInCity(getPlacesByNiche(niche), city)
    .filter((p) => !p.duplicate_of && !isMisfiled(p) && p.address && p.phone && p.lat != null)
    .sort((a, b) => Number(isIndexablePlace(b)) - Number(isIndexablePlace(a)) || b.trust_score - a.trust_score);
  cache.set(key, list);
  return list;
}

export function cityNicheCombos(): Array<{ city: CitySlug; niche: Niche }> {
  return CITY_NICHE_CITIES.flatMap((slug) => {
    const city = CITIES.find((c) => c.slug === slug)!;
    return CITY_NICHES.filter((n) => cityNichePlaces(slug, n).length >= MIN_CITY_NICHE_PLACES).map((niche) => ({ city, niche }));
  });
}

export function hasCityNiche(lang: Lang, citySlug: string, niche: Niche): boolean {
  return CITY_NICHE_LANGS.includes(lang) && cityNicheCombos().some((c) => c.city.slug === citySlug && c.niche === niche);
}

/**
 * The one page per language that should rank for "{niche} in {city}". Where a
 * city page exists, the older top-10 guide in that language points to it.
 */
export function cityNicheUrl(lang: Lang, citySlug: string, niche: Niche): string {
  return hasCityNiche(lang, citySlug, niche)
    ? `${SITE.origin}/${lang}/c/${niche}/${citySlug}/`
    : `${SITE.origin}/${lang}/guide/${citySlug}-${niche}/`;
}

export function cityNicheAlternates(city: CitySlug, niche: Niche): Record<string, string> {
  const langs = hasEnoughGuidePlaces(city, niche) ? SUPPORTED_LANGS : CITY_NICHE_LANGS;
  return withXDefault(Object.fromEntries(langs.map((l) => [l, cityNicheUrl(l, city.slug, niche)])));
}
