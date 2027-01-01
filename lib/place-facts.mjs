// Corrections applied to every place before it is shown. Plain JS so the Next
// app (lib/data.ts) and scripts/build-handles.mjs use exactly the same rules.

// Community posts were attached by loose word matching, so "Grand Massage"
// collected threads about Grand Turk. Keep a post only if it names the venue.
const GENERIC = new Set(
  ("spa massage thai thailand bangkok phuket chiang mai pattaya hua hin koh samui tao phangan krabi the and " +
   "school cooking class academy yoga pilates studio gym camp muay muaythai boxing diving dive center centre " +
   "wellness retreat resort hotel coworking co working space cafe club house health beauty foot oil by of in " +
   "at for traditional shop branch training fitness you your my me day time relax relaxing easy center point best " +
   "happy deep love scuba freediving diver divers stadium one first new good big little royal garden home work").split(" "),
);

/** @param {string | null | undefined} s */
export function cleanMentionText(s) {
  return (s || "")
    .replace(/\{\{\/?e+m\}\}|\{\{[^}]*$|<\/?em>/g, "")
    .replace(/&gt;/g, ">").replace(/&lt;/g, "<").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&")
    .trim();
}

/** @param {string} s */
const words = (s) => cleanMentionText(s).toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();

// Posts about crimes or deaths are never attached automatically: a wrong match
// would accuse a real business. Those need a person to read them first.
const SERIOUS = /\b(assault\w*|rap(e|ed|ist)|murder\w*|dead|died|death|scam\w*|robbed|stole|traffick\w*|overdose)\b|성폭행|성추행|사망|사기|ข่มขืน|เสียชีวิต|โกง/i;

/** @param {string} name @param {string} text @returns {boolean} */
export function mentionsPlace(name, text) {
  if (SERIOUS.test(text)) return false;
  const hay = ` ${words(text)} `;
  const all = words(name).split(" ").filter((w) => w.length > 1);
  if (all.length === 0) return false;
  const own = all.filter((w) => !GENERIC.has(w));
  if (own.length === 0) return false;
  if (all.length > 1 && hay.includes(` ${all.join(" ")} `)) return true;
  // One ordinary word ("grand", "relax") proves nothing unless it appears
  // next to the word that follows it in the name.
  if (own.length === 1) {
    const i = all.indexOf(own[0]);
    const pair = i + 1 < all.length ? `${all[i]} ${all[i + 1]}` : i > 0 ? `${all[i - 1]} ${all[i]}` : "";
    return !!pair && hay.includes(` ${pair} `);
  }
  return own.every((w) => hay.includes(` ${w} `));
}

/** @type {Array<[string, number, number]>} */
const HUBS = [
  ["Bangkok", 13.75, 100.53], ["Chiang Mai", 18.79, 98.99], ["Phuket", 7.9, 98.36],
  ["Pattaya", 12.92, 100.89], ["Hua Hin", 12.57, 99.95], ["Koh Samui", 9.52, 100.02],
  ["Koh Tao", 10.09, 99.84], ["Koh Phangan", 9.74, 100.03], ["Krabi", 8.06, 98.9],
  ["Chiang Rai", 19.91, 99.83],
];

/** @param {{lat?: number, lng?: number, google_maps_url?: string}} p @returns {[number, number] | null} */
export function coordsOf(p) {
  if (p.lat != null && p.lng != null) return [p.lat, p.lng];
  const m = /!3d(-?[\d.]+)!4d(-?[\d.]+)/.exec(p.google_maps_url || "");
  return m ? [Number(m[1]), Number(m[2])] : null;
}

/** @param {[number, number]} c */
export function inThailand([lat, lng]) {
  return lat > 5.55 && lat < 20.6 && lng > 97.2 && lng < 105.8;
}

// The scraped city is the search term that found the place, so it is
// sometimes hundreds of km off. The map pin wins when they disagree.
// Neighbouring provinces the scrape filed under Bangkok.
/** @type {Array<[string, RegExp]>} */
const PROVINCES = [
  ["Samut Prakan", /สมุทรปราการ|Samut Prakan/i],
  ["Nonthaburi", /นนทบุรี|Nonthaburi/i],
  ["Pathum Thani", /ปทุมธานี|Pathum Thani/i],
];

/** @param {string} city @param {[number, number] | null} c @param {string} [address] @returns {string} */
export function correctCity(city, c, address = "") {
  if (city === "Bangkok" && !/กรุงเทพ|Bangkok(?! Rd)/i.test(address)) {
    const province = PROVINCES.find(([, re]) => re.test(address));
    if (province) return province[0];
  }
  if (!c) return city;
  const dist = HUBS.map(([name, lat, lng]) => /** @type {[string, number]} */ ([
    name, 111.2 * Math.hypot(c[0] - lat, (c[1] - lng) * Math.cos((c[0] * Math.PI) / 180)),
  ])).sort((a, b) => a[1] - b[1]);
  const own = dist.find(([name]) => name === city);
  const [near, km] = dist[0];
  if (own && own[1] > 60) return km < 40 ? near : "";
  if (!city && km < 20) return near;
  return city;
}
