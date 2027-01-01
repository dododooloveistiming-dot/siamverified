// Trims out/ after `next build` and checks it fits Cloudflare's free plan
// (20,000 files per deploy, 25 MiB per file).
import fs from "node:fs";
import path from "node:path";

const OUT = path.resolve("out");
const MAX_FILES = 19_500;
const MAX_BYTES = 25 * 1024 * 1024;
// The only dataset the browser fetches (components/VerifyBox.tsx). The rest
// of public/data is build input.
const KEEP_DATA = new Set(["handles.json"]);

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
if (redirects.length) {
  const f = path.join(OUT, "_redirects");
  // Exact rules go first: Cloudflare uses the first match.
  fs.writeFileSync(f, redirects.join("\n") + "\n" + fs.readFileSync(f, "utf-8"));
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
