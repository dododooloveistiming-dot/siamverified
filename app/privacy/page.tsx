import type { Metadata } from "next";
import { SITE } from "@/lib/i18n";
import PrivacyText from "@/components/PrivacyText";

export const dynamic = "force-static";

// Older address, kept because it is linked elsewhere. /en/privacy/ is the main one.
export const metadata: Metadata = {
  title: `Privacy Policy — ${SITE.name}`,
  description: `How ${SITE.name} collects and uses data: analytics, advertising cookies and the listings themselves.`,
  alternates: { canonical: `${SITE.origin}/en/privacy/` },
};

export default function PrivacyPage() {
  return <PrivacyText />;
}
