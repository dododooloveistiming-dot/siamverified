import "server-only";
import fs from "node:fs";
import path from "node:path";
import { cityNichePlaces } from "./city-niche";
import { nearestStation } from "./area";
import { loadPlaces } from "./data";
import { isIndexablePlace } from "./reviews";
import type { Lang, Niche, Place } from "./types";

// Long-form guides. Each file is content/articles/{slug}.{lang}.md: a small
// header (title, description, topic, related FAQ slugs, optional updated) and
// a Markdown body whose first paragraph answers the question. English and
// Korean are written separately; other languages have no copy.
export const ARTICLE_LANGS: Lang[] = ["en", "ko"];
const PUBLISHED = "2027-01-02";
const DIR = path.join(process.cwd(), "content", "articles");

export type Article = {
  slug: string;
  lang: Lang;
  title: string;
  description: string;
  topic: Niche | "general";
  related: string[];
  published: string;
  updated: string;
  answer: string;
  body: string;
};

// Reading order on the index page and in "latest" lists.
const ORDER = [
  "bangkok-spa-instagram-real", "check-thai-massage-licence", "messages-before-you-pay", "tourist-overcharges-who-to-call",
  "thai-massage-prices-bangkok", "bangkok-sauna-ice-bath-prices", "bangkok-spas-near-bts-mrt", "koh-tao-open-water-prices",
  "one-month-muay-thai-camp-cost", "muay-thai-tickets-bangkok", "muay-thai-bangkok-or-chiang-mai", "dtv-visa-muay-thai-cooking",
  "chiang-mai-burning-season-2027", "chiang-mai-cooking-classes-compared", "similan-islands-2027", "learn-freediving-thailand",
  "diving-then-flying", "10-day-silent-retreat-thailand", "sauna-ice-bath-massage-ask-doctor", "what-a-trust-score-tells-you",
];

const onMetro = (s: { name: string }) => /^(BTS|MRT) /.test(s.name);

// Stations with the most listings nearby. Counts only: little-documented shops
// are not named in an article, because we can't tell what they are.
function stationTable(): string {
  const by = new Map<string, number[]>();
  for (const p of cityNichePlaces("bangkok", "spa")) {
    const s = nearestStation(p);
    if (s && onMetro(s) && s.meters <= 500) by.set(s.name, [...(by.get(s.name) ?? []), s.meters]);
  }
  const rows = [...by].sort((a, b) => b[1].length - a[1].length).slice(0, 12)
    .map(([station, m]) => `| ${station} | ${m.filter((x) => x <= 250).length} | ${m.length} |`);
  return ["| Station | Within 250 m | Within 500 m |", "|---|---|---|", ...rows].join("\n");
}

// Bangkok spas with plenty of public evidence, by distance to their station.
function nearSpaTable(): string {
  const rows = loadPlaces().places
    .filter((p) => p.city === "Bangkok" && /^(spa|wellness)$/.test(p.niche) && p.trust_score >= 50 && /spa|massage|onsen/i.test(p.name) && isIndexablePlace(p))
    .map((p) => ({ p, s: nearestStation(p) }))
    .filter((x): x is { p: Place; s: { name: string; meters: number } } => !!x.s && onMetro(x.s) && x.s.meters <= 700)
    .sort((a, b) => b.p.trust_score - a.p.trust_score).slice(0, 20)
    .sort((a, b) => a.s.name.localeCompare(b.s.name) || a.s.meters - b.s.meters)
    .map(({ p, s }) => `| [${p.name.replace(/[|[\]]/g, " ").replace(/[\u0E00-\u0E7F]+/g, "").replace(/\s+/g, " ").trim()}](/en/place/${p.slug}/) | ${s.name} | ${s.meters} m |`);
  return ["| Spa | Station | Straight line |", "|---|---|---|", ...rows].join("\n");
}

const TABLES: Record<string, () => string> = { stations: stationTable, nearspas: nearSpaTable };

function parse(file: string): Article {
  const [slug, lang] = file.replace(/\.md$/, "").split(".") as [string, Lang];
  const raw = fs.readFileSync(path.join(DIR, file), "utf-8").replace(/\r\n/g, "\n");
  const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(raw);
  if (!m) throw new Error(`content/articles/${file}: header missing`);
  const head = Object.fromEntries(m[1].split("\n").map((l) => [l.slice(0, l.indexOf(":")), l.slice(l.indexOf(":") + 1).trim()]));
  if (!head.title || !head.description || !head.topic) throw new Error(`content/articles/${file}: title, description and topic are required`);
  const text = m[2].trim().replace(/@@(\w+)@@/g, (_, k: string) => {
    if (!TABLES[k]) throw new Error(`content/articles/${file}: unknown table ${k}`);
    return TABLES[k]();
  });
  const cut = text.indexOf("\n\n");
  return {
    slug, lang,
    title: head.title,
    description: head.description,
    topic: head.topic as Article["topic"],
    related: (head.related ?? "").split(",").map((s) => s.trim()).filter(Boolean),
    published: head.published || PUBLISHED,
    updated: head.updated || head.published || PUBLISHED,
    answer: text.slice(0, cut),
    body: text.slice(cut + 2),
  };
}

let cache: Article[] | null = null;
function all(): Article[] {
  const rank = (a: Article) => (ORDER.indexOf(a.slug) + 1 || ORDER.length + 1);
  return (cache ??= fs.readdirSync(DIR).filter((f) => f.endsWith(".md")).map(parse).sort((a, b) => rank(a) - rank(b)));
}

export const hasArticles = (lang: Lang) => ARTICLE_LANGS.includes(lang);
export const listArticles = (lang: Lang): Article[] => all().filter((a) => a.lang === lang);
export const getArticle = (slug: string, lang: Lang) => all().find((a) => a.slug === slug && a.lang === lang);
export const articleLangs = (slug: string): Lang[] => all().filter((a) => a.slug === slug).map((a) => a.lang);
/** Articles that name this FAQ as related. */
export const articlesForFaq = (faq: string, lang: Lang) => listArticles(lang).filter((a) => a.related.includes(faq));
