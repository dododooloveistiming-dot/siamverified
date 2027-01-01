import type { Metadata } from "next";
import { SITE, SUPPORTED_LANGS, t, withXDefault } from "@/lib/i18n";
import type { Lang } from "@/lib/types";
import ContactCards from "@/components/ContactCards";

export const dynamic = "force-static";

export function generateStaticParams() {
  return SUPPORTED_LANGS.map((lang) => ({ lang }));
}

export function generateMetadata({ params }: { params: { lang: Lang } }): Metadata {
  return {
    title: `${t("ft_contact", params.lang)} — ${SITE.name}`,
    description: t("ct_intro", params.lang),
    alternates: {
      canonical: `${SITE.origin}/${params.lang}/contact/`,
      languages: withXDefault(Object.fromEntries(SUPPORTED_LANGS.map((l) => [l, `${SITE.origin}/${l}/contact/`]))),
    },
  };
}

export default function ContactPage({ params }: { params: { lang: Lang } }) {
  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-black tracking-tight">{t("ft_contact", params.lang)}</h1>
      <p className="mb-6 mt-3 max-w-2xl leading-relaxed">{t("ct_intro", params.lang)}</p>
      <ContactCards lang={params.lang} />
    </main>
  );
}
