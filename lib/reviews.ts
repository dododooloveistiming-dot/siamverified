import type { Place } from "@/lib/types";

// A page is worth indexing when it shows at least three practical facts and
// two independent signs that the venue exists. Everything counted here is
// visible on the page. Pages below the bar are noindexed.
export function isIndexablePlace(place: Place): boolean {
  const b = place.source_badges;
  const facts = [
    !!place.address,
    !!place.phone,
    !!place.website,
    (place.opening_hours_json || "").length > 5,
    place.price_min_thb > 0,
  ].filter(Boolean).length;
  const evidence = [
    place.rating != null,
    b.reddit + b.pantip + b.naver > 0,
    b.videos > 0,
    !!place.founding_year,
  ].filter(Boolean).length;
  return facts >= 3 && evidence >= 2;
}
