import type { Metadata } from "next";
import Link from "next/link";
import { ARTICLE_LANGS, listArticles } from "@/lib/articles";
import { SITE, t, withXDefault } from "@/lib/i18n";
import { genericOgImage } from "@/lib/og";
import JsonLd, { breadcrumbs } from "@/components/JsonLd";
import { NICHE_META, type Lang } from "@/lib/types";

export const dynamic = "force-static";

export function generateStaticParams() {
  return ARTICLE_LANGS.map((lang) => ({ lang }));
}

export function generateMetadata({ params }: { params: { lang: Lang } }): Metadata {
  const { lang } = params;
  const title = `${t("art_h1", lang)} — ${SITE.name}`;
  const description = t("art_sub", lang);
  const url = `${SITE.origin}/${lang}/articles/`;
  return {
    title,
    description,
    alternates: { canonical: url, languages: withXDefault(Object.fromEntries(ARTICLE_LANGS.map((l) => [l, `${SITE.origin}/${l}/articles/`]))) },
    openGraph: { title, description, url, type: "website", images: genericOgImage(title) },
  };
}

export default function ArticlesIndex({ params }: { params: { lang: Lang } }) {
  const { lang } = params;
  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <JsonLd data={{ "@context": "https://schema.org", ...breadcrumbs([[SITE.name, `${SITE.origin}/${lang}/`], [t("art_nav", lang), `${SITE.origin}/${lang}/articles/`]]) }} />
      <h1 className="text-3xl font-black tracking-tight sm:text-4xl">{t("art_h1", lang)}</h1>
      <p className="mt-2 max-w-2xl text-base muted">{t("art_sub", lang)}</p>
      <ul className="mt-8 grid gap-3 sm:grid-cols-2">
        {listArticles(lang).map((a) => (
          <li key={a.slug}>
            <Link href={`/${lang}/articles/${a.slug}/`} className="block h-full rounded-xl border border-ink-100 bg-white p-4 transition hover:border-emerald-400 dark:border-ink-800 dark:bg-ink-900">
              <h2 className="font-bold leading-snug"><span aria-hidden="true">{a.topic === "general" ? "🧭" : NICHE_META[a.topic].emoji}</span> {a.title}</h2>
              <p className="mt-2 text-sm muted">{a.description}</p>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
