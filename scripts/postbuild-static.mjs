// Trims out/ after `next build` and checks it fits Cloudflare's free plan
// (20,000 files per deploy, 25 MiB per file).
import fs from "node:fs";
import path from "node:path";

const OUT = path.resolve("out");
const MAX_FILES = 19_500;
const MAX_BYTES = 25 * 1024 * 1024;
// public/data is build input. The browser reads /verify-index.json instead.
const KEEP_DATA = new Set();

for (const name of fs.readdirSync(path.join(OUT, "data"))) {
  if (!KEEP_DATA.has(name)) fs.rmSync(path.join(OUT, "data", name), { recursive: true });
}

// Filter pages that were not built this time (no data behind them) go to
// their category instead of a 404.
const redirects = [];
for (const lang of fs.readdirSync(OUT).filter((d) => /^[a-z]{2}$/.test(d))) {
  const c = path.join(OUT, lang, "c");
  for (const niche of fs.readdirSync(c)) {
    if (!fs.existsSync(path.join(c, niche, "index.html"))) continue;
    for (const f of ["active", "established"]) {
      if (!fs.existsSync(path.join(c, niche, f))) redirects.push(`/${lang}/c/${niche}/${f}/ /${lang}/c/${niche}/ 302`);
    }
  }
}
// Retired Klook posts (see loadBlogPosts). Covers the old locale copies too.
const posts = JSON.parse(fs.readFileSync("public/data/posts_ko.json", "utf-8")).posts || [];
for (const { slug } of posts.filter((p) => p.slug.endsWith("-bookable"))) {
  redirects.push(`/ko/blog/${slug}/ /ko/blog/ 301`);
}
// Guides exist in English and Korean. Other languages (the language menu keeps
// the path) and guides without a Korean version go to the English one.
for (const lang of fs.readdirSync(OUT).filter((d) => /^[a-z]{2}$/.test(d) && !fs.existsSync(path.join(OUT, d, "articles")))) {
  redirects.push(`/${lang}/articles/* /en/articles/:splat 302`);
}
for (const slug of fs.readdirSync(path.join(OUT, "en", "articles"))) {
  if (fs.existsSync(path.join(OUT, "en", "articles", slug, "index.html")) && !fs.existsSync(path.join(OUT, "ko", "articles", slug))) {
    redirects.push(`/ko/articles/${slug}/ /en/articles/${slug}/ 302`);
  }
}
if (redirects.length) {
  const f = path.join(OUT, "_redirects");
  // Exact rules go first: Cloudflare uses the first match.
  fs.writeFileSync(f, redirects.join("\n") + "\n" + fs.readFileSync(f, "utf-8"));
}

// Thin places exist in English and Korean only. Point other languages' links
// at the English page. Language codes are all two letters, so the byte
// lengths inside the page payload stay valid.
const built = new Map();
const hasPage = (lang, slug) => {
  const k = `${lang}/${slug}`;
  if (!built.has(k)) built.set(k, fs.existsSync(path.join(OUT, lang, "place", decodeURIComponent(slug), "index.html")));
  return built.get(k);
};
let relinked = 0;
(function walk(dir, lang = "en") {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { walk(p, dir === OUT && /^[a-z]{2}$/.test(e.name) ? e.name : lang); continue; }
    if (!/^index\.(html|txt)$/.test(e.name)) continue;
    const before = fs.readFileSync(p, "utf-8");
    const after = before.replace(/(["(])\/(th|zh|ja|ar|id|vi)\/place\/([^"\\/]+)\//g, (m, q, lang, slug) => {
      if (hasPage(lang, slug)) return m;
      relinked++;
      return `${q}/en/place/${slug}/`;
    // app/layout.tsx can only write lang="en"; crawlers read this tag as is.
    }).replace('<html lang="en"', `<html lang="${lang}"${lang === "ar" ? ' dir="rtl"' : ""}`);
    if (after !== before) fs.writeFileSync(p, after);
  }
})(OUT);
console.log(`place links pointed at English: ${relinked}`);

// Every sitemap entry must be a built page that is indexable and canonical to
// itself; otherwise the build fails here instead of in Search Console.
const bad = [];
let listed = 0;
for (const f of fs.readdirSync(path.join(OUT, "sitemaps"))) {
  const xml = fs.readFileSync(path.join(OUT, "sitemaps", f), "utf-8");
  for (const [, loc] of xml.matchAll(/<url><loc>([^<]+)<\/loc>/g)) {
    listed++;
    const file = path.join(OUT, decodeURI(new URL(loc.replace(/&amp;/g, "&")).pathname), "index.html");
    if (!fs.existsSync(file)) { bad.push(`missing ${loc}`); continue; }
    const head = fs.readFileSync(file, "utf-8");
    const canonical = /<link rel="canonical" href="([^"]+)"/.exec(head)?.[1]?.replace(/&amp;/g, "&");
    if (/<meta name="robots" content="[^"]*noindex/.test(head)) bad.push(`noindex ${loc}`);
    else if (!canonical || decodeURI(canonical) !== decodeURI(loc.replace(/&amp;/g, "&"))) bad.push(`canonical ${loc} -> ${canonical}`);
  }
}
// Scraped Google review cards must never reach a page again.
for (const { slug } of posts) {
  const f = path.join(OUT, "ko", "blog", slug, "index.html");
  if (fs.existsSync(f) && /รีวิว · |คำตอบจากเจ้าของ|เดือนที่แล้ว/.test(fs.readFileSync(f, "utf-8"))) bad.push(`review text ${slug}`);
}
for (const lang of ["en", "ko", "ar"]) {
  const tag = lang === "ar" ? '<html lang="ar" dir="rtl"' : `<html lang="${lang}"`;
  if (!fs.readFileSync(path.join(OUT, lang, "index.html"), "utf-8").includes(tag)) bad.push(`html lang ${lang}`);
}
console.log(`sitemaps: ${listed} URLs, ${bad.length} problems`);
if (bad.length) {
  console.error(bad.slice(0, 20).join("\n"));
  process.exit(1);
}

let files = 0, bytes = 0, html = 0;
const tooBig = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { walk(p); continue; }
    // index.txt is the client-navigation payload. Without it a link falls
    // back to a normal page load, so place pages go without: they would
    // otherwise double the file count past the limit.
    if (e.name === "index.txt" && /[\\/]place[\\/]/.test(p)) { fs.rmSync(p); continue; }
    const { size } = fs.statSync(p);
    files++; bytes += size;
    if (e.name.endsWith(".html")) html++;
    if (size > MAX_BYTES) tooBig.push(path.relative(OUT, p));
  }
})(OUT);

console.log(`out/: ${files} files (${html} html), ${(bytes / 1e6).toFixed(0)} MB`);
if (tooBig.length) { console.error("Over 25 MiB:", tooBig); process.exit(1); }
if (files > MAX_FILES) {
  console.error(`${files} files is over the ${MAX_FILES} safety limit. Trim FULL_PLACE_LANGS or upgrade the plan.`);
  process.exit(1);
}
