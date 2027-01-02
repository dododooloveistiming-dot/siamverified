// Also lists sky-diving operators that were filed under scuba diving.
// Listings whose own name advertises a sexual service. AdSense bars ads on
// sites promoting them (support.google.com/publisherpolicies/answer/10502938)
// and they are not what this directory is for, so they are dropped at load.
// Name-only and explicit terms on purpose: "outcall" alone is an ordinary
// home-visit massage, and review text throws too many false positives.
const EXCLUDED_NAME =
  /\bnuru|\berotic|\bsoapy\b|\bsensual\b|\blingam\b|\byoni\b|\bprostate\b|happy ending|russian girl|อาบอบนวด|นูรู|누루|에로틱|변마|밤문화|유흥|色情|ヌル|\bescort|全套|一条龙|抓龙筋|抓凤筋|kiss club|^annies massage$|skydiv|sky adventures/i;

const EXCLUDED_SITE = /nuru|escort|erotic|hotthai69|soapy/i;

export function isExcludedListing(name: string, website?: string | null): boolean {
  return EXCLUDED_NAME.test(name) || EXCLUDED_SITE.test(website || "");
}

// Domains the venue has lost: on 2 January 2027 these led to gambling or spam
// sites. The listing stays, the link goes.
const HIJACKED_SITE = /\/\/(www\.)?(lionsheadboxing\.com|asiaherbassociation\.com)/i;

export const isHijackedSite = (website: string) => HIJACKED_SITE.test(website);
