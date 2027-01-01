import type { Metadata } from "next";
import { SITE, SUPPORTED_LANGS, t } from "@/lib/i18n";
import type { Lang } from "@/lib/types";
import PrivacyText from "@/components/PrivacyText";

export const dynamic = "force-static";

export function generateStaticParams() {
  return SUPPORTED_LANGS.map((lang) => ({ lang }));
}

// The text exists in English only, so every language points to that version.
export const metadata: Metadata = {
  title: `Privacy Policy — ${SITE.name}`,
  description: `How ${SITE.name} collects and uses data: analytics, advertising cookies and the listings themselves.`,
  alternates: { canonical: `${SITE.origin}/en/privacy/` },
};

export default function PrivacyPage({ params }: { params: { lang: Lang } }) {
  const note = t("lg_en_only", params.lang);
  return (
    <>
      {params.lang !== "en" && <p className="mx-auto max-w-2xl px-4 pt-6 text-sm muted">{note}</p>}
      <div lang="en" dir="ltr"><PrivacyText /></div>
    </>
  );
}
