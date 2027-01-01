# Verified Thai (verifiedthai.com)

Independent Thailand business directory. Up to 6 public sources per place. Revenue is display ads only.

Hybrid Next.js 14 (App Router):
- Directory pages — pre-rendered (SSG) per language for `(places × 6 langs)`
- /dashboard, /auth, /api — parked as `*.server.ts(x)`, not built (see `lib/features.ts`)

## Stack

```
CSV master data ─┐
                 ├→ scripts/build-data.mjs ─→ public/data/places.json + by-niche/*.json + community/*.json
JSON sidecars ───┘                                ↓
                                          next build (output: export)
                                                ↓
                                          static HTML × 6 langs × N places
                                                ↓
                                          scripts/deploy.ps1 → Cloudflare Workers static assets
```

All filter / sort / search happens in the browser against pre-fetched JSON.

## Run locally

```bash
npm install
npm run data    # CSV → public/data/places.json (+ handles.json)
npm run dev     # http://localhost:3000
npm run build   # production build
```

## Routes

```
/                          → redirects to /en/
/[lang]/                   → landing (8 langs: en/ko/th/zh/ja/ar/id/vi)
/[lang]/verify/            → paste an IG/TikTok handle → trust verdict
/[lang]/social/            → venues with a social account, evidence-ranked
/[lang]/w/                 → wellness collections hub
/[lang]/w/[collection]/    → sauna, pilates, yoga, thai-massage, …
/[lang]/c/[niche]/         → category landing — search/filter/sort
/[lang]/place/[slug]/      → place detail + sticky CTA + JSON-LD
/b2b/dashboard/            → B2B demo (noindex)
```

## Verify (`/[lang]/verify/`)

The entry point for social referrals: someone sees a sauna or pilates studio
on Instagram/TikTok and wants to know whether it's real before booking.

`scripts/build-handles.mjs` → `public/data/handles.json` (452 KB) maps every
Instagram / TikTok / Facebook / YouTube / LINE handle and website domain we
know to a compact per-place record. The lookup runs entirely in the browser
(`lib/verify.ts`), so a check costs no server compute. A miss falls back to
name matching and then reads "not verified yet" — never "fake".

Coverage is partial and the page says so: 1,096 of 3,347 venues carry a
social handle.

## Collections (`/[lang]/w/[collection]/`)

Searches the seven `Niche` buckets hide — sauna and hot springs inside `spa`,
pilates and yoga inside `yoga-pilates`. Derived from venue name + Google
category in `lib/collections.ts`, *not* stored: a new niche would mean
re-running the whole scrape → CSV → build-data pipeline. Collections below
`MIN_COLLECTION_PLACES` (12) don't build — `ice-bath` sits at 3 and opens by
itself once those venues are scraped.

## Niches (7)

`muay-thai` · `yoga-pilates` · `wellness` · `cooking` · `diving` · `spa` · `coworking`

Defined in `lib/types.ts` (`NICHE_META`) with 6-language names + taglines.

## Multi-source Trust Score

Every place is cross-checked against:

```
Google · Reddit · Naver · Pantip · YouTube · Bookimed · Photos · Official websites
```

Formula lives in `scripts/build-data.mjs` (`trustScore()`). Public, auditable.
Higher source diversity = higher score. Paid promotion cannot move the score.

## i18n

`lib/i18n.ts` — translations + `t(key, lang)` lookup.
`lib/types.ts` — `nicheName(niche, lang)` + `nicheTagline(niche, lang)`.
Arabic auto-applies `dir="rtl"` via `components/SetHtmlLang.tsx`.

## Customize

- `lib/i18n.ts` → site name, tagline, translations
- `lib/types.ts` → `NICHE_META` (niche labels + taglines)
- `scripts/build-data.mjs` → `trustScore()` formula, partner selection
- `tailwind.config.ts` → brand colors (ink + emerald default)

## Hosting & deploys

Cloudflare Workers static assets: Worker `verifiedthai`, routes in `wrangler.jsonc`.
The free plan allows 20,000 files per deploy; `postbuild-static.mjs` fails the build
above 19,500.

**A push does not deploy.** Ship with:

```bash
powershell -File scripts/deploy.ps1     # build + deploy + purge edge cache
```

`weekly_update.ps1` and `monthly_rescrape.ps1` call it after their commit.
It uploads with the wrangler login in `C:\Users\yunmin\.cloudflare-yunmindoneit` and
purges with `CLOUDFLARE_API_TOKEN` / `CLOUDFLARE_ZONE_ID` from `.env.local` (gitignored).

### Alerting

Each scheduled script sends **exactly one Telegram message per run** via
`scripts/notify.ps1` — a red alert listing what broke, or a silent one-line
heartbeat on success. Uses the `TELEGRAM_BOT_TOKEN` / `TELEGRAM_CHAT_ID`
already in `.env.local` for inquiry notifications.

The heartbeat matters as much as the alert. From 2026-07-05 to 2026-09-03
every run failed to push, logged one line, and carried on: `origin/main` fell
21 commits behind and — deploys being push-triggered then — no data refresh
reached the site for two months. Nothing was watching the log. A run that
never starts sends nothing at all, so an *expected but missing* message is the
only thing that can surface it.

Deploying no longer depends on pushing. The push is a backup; `deploy.ps1` is
the delivery path and runs either way.

### Why it is a static export

Vercel suspended the site twice (`402 DEPLOYMENT_DISABLED`) after crawlers used up the
free tier by rendering place pages on demand. Static asset requests on Cloudflare are
free and unmetered, so nothing renders on demand now.

- Every place has `en` and `ko` pages. Other languages are built only for indexable
  places; `app/not-found.tsx` sends the rest to the English page.
- Zone cache rules still hold HTML at the edge, so `deploy.ps1` must purge.
- `middleware.ts` does not run, so the crawler blocklist is `robots.txt` only.

### Parked features

Owner dashboard, sign-in, and inquiry and booking forms need a server and a database.
Their code is kept as `*.server.ts(x)`; `OWNER_BACKEND` in `lib/features.ts` hides the UI.

### Data rules

`lib/place-facts.mjs` and `lib/excluded.ts` are applied on load: city from the map pin,
unrelated community posts dropped, sexual-service listings excluded. Google review text
is not republished. `lib/claims.ts` holds wording about what the site has checked.
