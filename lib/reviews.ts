import type { Place } from "@/lib/types";

// Shops that sell gear, offices and plain restaurants that the scrape filed
// under an activity. Kept reachable, not offered to search.
const OFF_TOPIC = /supply store|sporting goods|wholesaler|corporate office|auditorium|party planner/i;
const TEACHES = /class|course|school|academy|studio|cook|culinary|สอน|เรียน|โรงเรียน/i;

// Home-visit services have no premises to list.
const NO_PREMISES = /outcall|out call|เอ้าท์คอล|출장|上门/i;

export function isMisfiled(place: Place): boolean {
  if (NO_PREMISES.test(place.name)) return true;
  const c = place.category || "";
  if (OFF_TOPIC.test(c.split(",")[0])) return true; // the first category is the main one
  return place.niche === "cooking" && /restaurant/i.test(c) && !/cook|school|class/i.test(c) && !TEACHES.test(place.name);
}

// At least three practical facts plus two independent signs that the venue
// exists, or four practical facts. Everything counted here is visible on the
// page. Also decides which places get a page in all languages.
export function hasEnoughDetail(place: Place): boolean {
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
  return (facts >= 3 && evidence >= 2) || facts >= 4;
}

// Worth offering to search: enough detail, filed correctly, and not a second
// listing of a venue that already has a page.
export function isIndexablePlace(place: Place): boolean {
  return hasEnoughDetail(place) && !isMisfiled(place) && !place.duplicate_of;
}
