import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ARTICLE_LANGS, articleLangs, getArticle, listArticles } from "@/lib/articles";
import { getLocalizedFaq } from "@/lib/faqs";
import { SITE, t, tf, withXDefault } from "@/lib/i18n";
import { genericOgImage } from "@/lib/og";
import AdSlot from "@/components/AdSlot";
import BlogMarkdown from "@/components/BlogMarkdown";
import JsonLd, { ORGANIZATION, breadcrumbs } from "@/components/JsonLd";
import { NICHE_META, type Lang } from "@/lib/types";

export const dynamic = "force-static";

export function generateStaticParams() {
  return ARTICLE_LANGS.flatMap((lang) => listArticles(lang).map((a) => ({ lang, slug: a.slug })));
}

const urlOf = (lang: Lang, slug: string) => `${SITE.origin}/${lang}/articles/${slug}/`;
const longDate = (d: string, lang: Lang) =>
  new Date(`${d}T00:00:00Z`).toLocaleDateString(lang === "ko" ? "ko-KR" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export function generateMetadata({ params }: { params: { lang: Lang; slug: string } }): Metadata {
  const a = getArticle(params.slug, params.lang);
  if (!a) return {};
  const url = urlOf(a.lang, a.slug);
  return {
    title: a.title,
    description: a.description,
    alternates: { canonical: url, languages: withXDefault(Object.fromEntries(articleLangs(a.slug).map((l) => [l, urlOf(l, a.slug)]))) },
    openGraph: { title: a.title, description: a.description, url, type: "article", publishedTime: a.published, modifiedTime: a.updated, images: genericOgImage(a.title) },
  };
}

export default function ArticlePage({ params }: { params: { lang: Lang; slug: string } }) {
  const { lang } = params;
  const a = getArticle(params.slug, lang);
  if (!a) notFound();
  const meta = a.topic === "general" ? undefined : NICHE_META[a.topic];
  const faqs = a.related.map((s) => getLocalizedFaq(s, lang)).filter((f): f is NonNullable<typeof f> => !!f);
  const list = listArticles(lang);
  const at = list.findIndex((x) => x.slug === a.slug);
  const rest = [...list.slice(at + 1), ...list.slice(0, at)];
  const more = [...rest.filter((x) => x.topic === a.topic), ...rest.filter((x) => x.topic !== a.topic)].slice(0, 4);
  const card = "block rounded-xl border border-ink-100 bg-white p-3 text-sm font-semibold leading-snug transition hover:border-emerald-400 dark:border-ink-800 dark:bg-ink-900";

  return (
    <main className="mx-auto max-w-3xl px-4 pb-20 pt-8">
      <JsonLd data={{
        "@context": "https://schema.org",
        "@graph": [
          breadcrumbs([[SITE.name, `${SITE.origin}/${lang}/`], [t("art_nav", lang), `${SITE.origin}/${lang}/articles/`], [a.title, urlOf(lang, a.slug)]]),
          {
            "@type": "Article",
            headline: a.title,
            description: a.description,
            inLanguage: lang,
            datePublished: a.published,
            dateModified: a.updated,
            mainEntityOfPage: urlOf(lang, a.slug),
            author: ORGANIZATION,
            publisher: ORGANIZATION,
          },
        ],
      }} />
      <nav className="text-xs muted">
        <Link href={`/${lang}/`} className="hover:underline">{SITE.name}</Link>
        <span className="mx-2">/</span>
        <Link href={`/${lang}/articles/`} className="hover:underline">{t("art_nav", lang)}</Link>
      </nav>
      <h1 className="mt-4 text-3xl font-black leading-tight tracking-tight sm:text-4xl">{a.title}</h1>
      <p className="mt-3 text-sm muted">{tf("art_checked", lang, { date: longDate(a.updated, lang) })}</p>
      <div className="mt-5 rounded-2xl border-l-4 border-emerald-500 bg-emerald-50/60 px-5 pb-5 pt-1 font-medium dark:bg-emerald-950/20">
        <BlogMarkdown source={a.answer} lang={lang} />
      </div>
      <article><BlogMarkdown source={a.body} lang={lang} /></article>

      <p className="mt-10 rounded-xl border border-ink-200 p-4 text-sm dark:border-ink-700">
        {t("art_note", lang)}{" "}
        <Link href={`/${lang}/contact/`} className="font-bold text-emerald-700 underline dark:text-emerald-400">{t("art_fix", lang)}</Link>
      </p>
      <AdSlot name="articleEnd" />

      {meta && (
        <Link href={`/${lang}/c/${a.topic}/`} className="mt-8 flex min-h-[56px] items-center gap-3 rounded-xl bg-emerald-600 px-4 py-3 font-bold text-white transition hover:bg-emerald-700">
          <span aria-hidden="true">{meta.emoji}</span>
          <span>{meta.name?.[lang] ?? meta.name?.en}</span>
        </Link>
      )}
      <section className="mt-10">
        <h2 className="mb-3 text-lg font-bold">{t("art_more", lang)}</h2>
        <ul className="grid gap-2 sm:grid-cols-2">
          {more.map((x) => <li key={x.slug}><Link href={`/${lang}/articles/${x.slug}/`} className={card}>{x.title}</Link></li>)}
        </ul>
      </section>
      {faqs.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-3 text-lg font-bold">{t("faq_related", lang)}</h2>
          <ul className="grid gap-2 sm:grid-cols-2">
            {faqs.map((f) => <li key={f.slug}><Link href={`/${lang}/faq/${f.slug}/`} className={card}>{f.question}</Link></li>)}
          </ul>
        </section>
      )}
    </main>
  );
}
