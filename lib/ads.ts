// AdSense ad units. Paste each unit's numeric ID from AdSense (Ads > By ad
// unit); a slot left empty renders nothing. NEXT_PUBLIC_ADSENSE_CLIENT_ID
// must be set too. No slots on search tools, saved lists, legal or 404 pages:
// Google does not allow ads on screens without content of their own.
export const AD_SLOTS = {
  home: "",
  list: "",
  placeMid: "",
  placeEnd: "",
  article: "",
  articleEnd: "",
} as const satisfies Record<string, string>;

export type AdSlotName = keyof typeof AD_SLOTS;
