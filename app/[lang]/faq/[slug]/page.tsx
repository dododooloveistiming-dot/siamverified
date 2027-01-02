import type { Metadata } from "next";
import AdSlot from "@/components/AdSlot";
import Link from "next/link";
import { notFound } from "next/navigation";
import { faqPrices, faqSources, PRICES_CHECKED, PRICE_HEADING, PRICE_NOTE, SOURCE_HEADING } from "@/lib/faq-prices";
import { getFaq, getLocalizedFaq, localizeFaq, isFaqTranslated, faqTranslatedLangs, listFaqs } from "@/lib/faqs";
import { SITE, SUPPORTED_LANGS, t, withXDefault } from "@/lib/i18n";
import type { Lang } from "@/lib/types";
import { NICHE_META } from "@/lib/types";
import { genericOgImage } from "@/lib/og";
import JsonLd, { breadcrumbs } from "@/components/JsonLd";
import { metaSentences } from "@/lib/meta-text";
import { articlesForFaq } from "@/lib/articles";

export const dynamic = "force-static";

export function generateStaticParams() {
  const params: Array<{ lang: Lang; slug: string }> = [];
  for (const lang of SUPPORTED_LANGS) {
    for (const f of listFaqs()) {
      params.push({ lang, slug: f.slug });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: { lang: Lang; slug: string };
}): Promise<Metadata> {
  const raw = getFaq(params.slug);
  if (!raw) return {};
  const faq = localizeFaq(raw, params.lang);
  const url = `${SITE.origin}/${params.lang}/faq/${params.slug}/`;
  // Only index a locale page that is genuinely translated; otherwise it serves
  // an English fallback and would be a duplicate under a mismatched hreflang.
  const indexable = isFaqTranslated(raw, params.lang);
  const translatedLangs = faqTranslatedLangs(raw, SUPPORTED_LANGS);
  return {
    title: `${faq.question} — ${SITE.name}`,
    description: metaSentences(faq.shortAnswer),
    robots: indexable ? undefined : { index: false, follow: true },
    alternates: {
      canonical: url,
      // hreflang points only to languages that actually have a translation.
      languages: withXDefault(Object.fromEntries(
        translatedLangs.map((l) => [l, `${SITE.origin}/${l}/faq/${params.slug}/`]),
      )),
    },
    openGraph: {
      title: faq.question,
      description: faq.shortAnswer,
      url,
      type: "article",
      images: genericOgImage(faq.question, faq.shortAnswer, "❓"),
    },
  };
}

export default function FaqDetailPage({
  params,
}: {
  params: { lang: Lang; slug: string };
}) {
  const lang = params.lang;
  const faq = getLocalizedFaq(params.slug, lang);
  if (!faq) notFound();
  const meta =
    faq.topic !== "general"
      ? NICHE_META[faq.topic as keyof typeof NICHE_META]
      : undefined;

  const relatedFaqs = faq.related
    .map((slug) => getLocalizedFaq(slug, lang))
    .filter((f): f is NonNullable<typeof f> => Boolean(f));

  const prices = faqPrices(params.slug);
  const sources = faqSources(params.slug);
  const guides = articlesForFaq(params.slug, lang).slice(0, 4);
  const paragraphs = faq.longAnswer.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

  return (
    <main className="pb-20">
      <JsonLd data={{
        "@context": "https://schema.org",
        "@graph": [
          breadcrumbs([
            [SITE.name, `${SITE.origin}/${lang}/`],
            [t("nav_faq", lang), `${SITE.origin}/${lang}/faq/`],
            [faq.question, `${SITE.origin}/${lang}/faq/${params.slug}/`],
          ]),
          {
            "@type": "FAQPage",
            mainEntity: [{
              "@type": "Question",
              name: faq.question,
              acceptedAnswer: { "@type": "Answer", text: [faq.shortAnswer, ...paragraphs].join("\n\n").replace(/\*\*/g, "") },
            }],
          },
        ],
      }} />
      <section className="relative isolate overflow-hidden bg-gradient-to-br from-ink-50 to-emerald-50 py-12 dark:from-ink-900 dark:to-emerald-950/40 sm:py-16">
        <div className="relative mx-auto max-w-3xl px-4">
          <nav className="text-xs muted">
            <Link href={`/${lang}/`} className="hover:underline">{SITE.name}</Link>
            <span className="mx-2">/</span>
            <Link href={`/${lang}/faq/`} className="hover:underline">{t("nav_faq", lang)}</Link>
            {faq.topic !== "general" && meta && (
              <>
                <span className="mx-2">/</span>
                <span>{meta.name?.[lang] ?? meta.name?.en ?? faq.topic}</span>
              </>
            )}
          </nav>
          <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
            <span>{meta?.emoji ?? "❓"}</span>
            <span className="uppercase tracking-wide">{faq.topic.replace("-", " ")}</span>
          </div>
          <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-5xl">
            {faq.question}
          </h1>
          <div className="mt-5 rounded-2xl border-l-4 border-emerald-500 bg-white p-5 text-base font-medium leading-relaxed dark:bg-ink-900">
            {faq.shortAnswer}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-3xl px-4 py-10">
        {/* Long answer */}
        <article className="prose prose-lg dark:prose-invert max-w-none">
          {paragraphs.map((p, i) => {
            // Render simple **bold** within paragraphs
            const parts = p.split(/(\*\*[^*]+\*\*)/g);
            return (
              <p key={i} className="mb-5 whitespace-pre-line text-base leading-relaxed">
                {parts.map((part, j) => {
                  if (part.startsWith("**") && part.endsWith("**")) {
                    return (
                      <strong key={j} className="font-bold">
                        {part.slice(2, -2)}
                      </strong>
                    );
                  }
                  return <span key={j}>{part}</span>;
                })}
              </p>
            );
          })}
        </article>

        {prices.length > 0 && (
          <section className="mt-8">
            <h2 className="mb-3 text-lg font-bold tracking-tight">{PRICE_HEADING[lang]}</h2>
            <ul className="divide-y divide-ink-100 rounded-xl border border-ink-100 bg-white dark:divide-ink-800 dark:border-ink-800 dark:bg-ink-900">
              {prices.map((p, i) => (
                <li key={i} className="flex items-center justify-between gap-4 px-4 py-2">
                  <span className="min-w-0">
                    <a href={p.url} target="_blank" rel="noopener nofollow" className="inline-block py-1 font-semibold underline decoration-ink-300 underline-offset-4 hover:decoration-emerald-500" dir="ltr">{p.name}</a>
                    <span className="block text-sm muted">{p.label[lang]}</span>
                  </span>
                  <span className="shrink-0 max-w-[45%] text-end font-bold tabular-nums" dir="ltr">{p.price}</span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-sm muted">{PRICE_NOTE[lang]} <time dateTime={PRICES_CHECKED} dir="ltr">{PRICES_CHECKED}</time></p>
          </section>
        )}
        {sources.length > 0 && (
          <p className="mt-8 text-sm muted">
            {SOURCE_HEADING[lang]} (<time dateTime={PRICES_CHECKED} dir="ltr">{PRICES_CHECKED}</time>):{" "}
            {sources.map(([name, url], i) => (
              <span key={url}>{i > 0 && " · "}<a href={url} target="_blank" rel="noopener nofollow" className="inline-block py-1 underline underline-offset-4" dir="ltr">{name}</a></span>
            ))}
          </p>
        )}

        {/* Next steps — directly after the answer, where interest is highest */}
        <div className="mt-8 grid gap-2 sm:grid-cols-2">
          {faq.topic !== "general" && meta && (
            <Link href={`/${lang}/c/${faq.topic}/`} className="flex min-h-[56px] items-center gap-3 rounded-xl bg-emerald-600 px-4 py-3 font-bold text-white transition hover:bg-emerald-700">
              <span aria-hidden="true">{meta.emoji}</span>
              <span>{meta.name?.[lang] ?? meta.name?.en}</span>
            </Link>
          )}
          <Link href={`/${lang}/verify/`} className="flex min-h-[56px] items-center gap-3 rounded-xl border border-ink-200 bg-white px-4 py-3 font-bold transition hover:border-emerald-400 dark:border-ink-700 dark:bg-ink-900">
            <span aria-hidden="true">🔎</span>
            <span>{t("verify_h1", lang)}</span>
          </Link>
        </div>
        {guides.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-3 text-lg font-bold tracking-tight">{t("art_more", lang)}</h2>
            <ul className="grid gap-2 sm:grid-cols-2">
              {guides.map((g) => (
                <li key={g.slug}>
                  <Link href={`/${lang}/articles/${g.slug}/`} className="block rounded-xl border border-ink-100 bg-white p-3 text-sm font-semibold leading-snug transition hover:border-emerald-400 dark:border-ink-800 dark:bg-ink-900">{g.title}</Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        <AdSlot name="articleEnd" />

        {/* Related */}
        {relatedFaqs.length > 0 && (
          <section className="mt-12">
            <h2 className="mb-4 text-lg font-bold tracking-tight">{t("faq_related", lang)}</h2>
            <ul className="grid gap-2 sm:grid-cols-2">
              {relatedFaqs.map((r) => (
                <li key={r.slug}>
                  <Link
                    href={`/${lang}/faq/${r.slug}/`}
                    className="block rounded-xl border border-ink-100 bg-white p-3 text-sm transition hover:border-emerald-400 dark:border-ink-800 dark:bg-ink-900"
                  >
                    <h3 className="font-semibold leading-snug">{r.question}</h3>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="mt-12 text-xs muted">
          <Link href={`/${lang}/faq/`} className="hover:underline">
            ← {t("faq_all_link", lang)}
          </Link>
        </div>
      </div>
    </main>
  );
}
