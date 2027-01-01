import type { Metadata } from "next";
import { SITE, SUPPORTED_LANGS, t } from "@/lib/i18n";
import type { Lang } from "@/lib/types";
import TermsText from "@/components/TermsText";

export const dynamic = "force-static";

export function generateStaticParams() {
  return SUPPORTED_LANGS.map((lang) => ({ lang }));
}

// The text exists in English only, so every language points to that version.
export const metadata: Metadata = {
  title: `Terms of Use — ${SITE.name}`,
  description: `What you can rely on when you use ${SITE.name}, and what you should check yourself.`,
  alternates: { canonical: `${SITE.origin}/en/terms/` },
};

export default function TermsPage({ params }: { params: { lang: Lang } }) {
  const note = t("lg_en_only", params.lang);
  return (
    <>
      {params.lang !== "en" && <p className="mx-auto max-w-2xl px-4 pt-6 text-sm muted">{note}</p>}
      <div lang="en" dir="ltr"><TermsText /></div>
    </>
  );
}
