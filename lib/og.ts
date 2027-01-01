import { SITE } from "./site";
import type { Place } from "./types";
import { resizeGooglePhoto } from "./googlePhoto";

// Social-card images. The site is static, so cards can't be drawn per request
// the way app/api/og/* (parked as *.server.tsx) did: pages share one branded
// image, and place pages use their own photo when its URL is a stable one.
export const DEFAULT_OG_IMAGE = `${SITE.origin}/og-default.png`;

// Title/subtitle/emoji are unused by the static card; the signature stays so
// callers don't change when per-page cards come back.
export function genericOgImage(_title: string, _subtitle?: string, _emoji?: string) {
  return [{ url: DEFAULT_OG_IMAGE, width: 1200, height: 630 }];
}

// Google's `/gps-cs-s/` photo URLs expire within weeks, so only `/p/` ones
// are safe to hand to crawlers that fetch the image later.
export function placeOgImage(place: Place): string {
  const photo = [place.top_photo_url, ...(place.photos_sample || [])].find((u) => u && u.includes("/p/"));
  return resizeGooglePhoto(photo, 1200) ?? DEFAULT_OG_IMAGE;
}
