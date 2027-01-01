import type { Metadata } from "next";
import { metaSentences } from "@/lib/meta-text";
import Link from "next/link";
import { SITE, SUPPORTED_LANGS, t, withXDefault } from "@/lib/i18n";
import type { Lang } from "@/lib/types";
import ContactCards from "@/components/ContactCards";
import JsonLd, { ORGANIZATION } from "@/components/JsonLd";

export const dynamic = "force-static";

export function generateStaticParams() {
  return SUPPORTED_LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: { lang: Lang };
}): Promise<Metadata> {
  const url = `${SITE.origin}/${params.lang}/about/`;
  return {
    title: `${t("ab_meta_title", params.lang)} — ${SITE.name}`,
    description: metaSentences(t("ab_meta_desc", params.lang)),
    alternates: {
      canonical: url,
      languages: withXDefault(Object.fromEntries(
        SUPPORTED_LANGS.map((l) => [l, `${SITE.origin}/${l}/about/`])
      )),
    },
  };
}

export default function AboutPage({ params }: { params: { lang: Lang } }) {
  const { lang } = params;
  return (
    <main className="pb-20">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "AboutPage", url: `${SITE.origin}/${lang}/about/`, inLanguage: lang, mainEntity: ORGANIZATION }} />
      <section className="relative isolate overflow-hidden bg-gradient-to-br from-emerald-600 via-emerald-700 to-emerald-900 py-14 text-white sm:py-20">
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-amber-400/30 blur-3xl" />
        <div className="absolute -bottom-24 -left-12 h-80 w-80 rounded-full bg-emerald-300/20 blur-3xl" />
        <div className="relative mx-auto max-w-4xl px-4">
          <nav className="text-xs text-white/80">
            <Link href={`/${lang}/`} className="hover:underline">{SITE.name}</Link>
            <span className="mx-2">/</span>
            <span>{t("ab_crumb", lang)}</span>
          </nav>
          <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-6xl">
            {t("ab_h1", lang)}
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-white/90 sm:text-base">
            {SITE.tagline[lang] ?? SITE.tagline.en}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 pt-10">
        <div className="rounded-2xl border border-ink-100 bg-white p-6 dark:border-ink-800 dark:bg-ink-900 sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
            <img
              src="/founder.jpg"
              alt="Shin Yunmin — Founder"
              className="h-32 w-32 shrink-0 rounded-full object-cover border border-ink-100 dark:border-ink-800"
              loading="lazy"
            />
            <div>
              <div className="text-xs uppercase tracking-wide opacity-60">{t("ab_founder", lang)}</div>
              <h2 className="mt-1 text-2xl font-bold">Shin Yunmin (신윤민)</h2>
              <p className="mt-2 text-sm leading-relaxed opacity-80">
                {t("ab_bio", lang)}
              </p>
              <p className="mt-4 text-sm leading-relaxed">
                <strong>{t("ab_why_label", lang)}</strong> {t("ab_why", lang)}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 pt-8">
        <h2 className="mb-4 text-2xl font-bold">{t("ab_contact", lang)}</h2>
        <ContactCards lang={lang} />
      </section>
    </main>
  );
}
