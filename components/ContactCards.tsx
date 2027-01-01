import { t } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

export default function ContactCards({ lang }: { lang: Lang }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <a
        href="mailto:thaiconnect33@gmail.com"
        className="rounded-2xl border border-ink-100 bg-white p-5 transition hover:border-emerald-400 dark:border-ink-800 dark:bg-ink-900"
      >
        <div className="text-xs uppercase tracking-wide opacity-60">{t("ab_email_label", lang)}</div>
        <div className="mt-1 break-all font-bold">thaiconnect33@gmail.com</div>
        <div className="mt-1 text-xs opacity-70">{t("ab_email_sub", lang)}</div>
      </a>

      <a
        href="https://line.me/ti/p/~838wyfih"
        target="_blank"
        rel="noopener"
        className="rounded-2xl border border-ink-100 bg-white p-5 transition hover:border-emerald-400 dark:border-ink-800 dark:bg-ink-900"
      >
        <div className="text-xs uppercase tracking-wide opacity-60">LINE</div>
        <div className="mt-1 font-bold">@838wyfih</div>
        <div className="mt-1 text-xs opacity-70">{t("ab_line_sub", lang)}</div>
      </a>

      <a
        href="https://wa.me/66610934014"
        target="_blank"
        rel="noopener"
        className="rounded-2xl border border-ink-100 bg-white p-5 transition hover:border-emerald-400 dark:border-ink-800 dark:bg-ink-900"
      >
        <div className="text-xs uppercase tracking-wide opacity-60">{t("ab_wa_label", lang)}</div>
        <div className="mt-1 font-bold">+66 61 093 4014</div>
        <div className="mt-1 text-xs opacity-70">EN · KO · TH</div>
      </a>

      <div className="rounded-2xl border border-ink-100 bg-white p-5 dark:border-ink-800 dark:bg-ink-900">
        <div className="text-xs uppercase tracking-wide opacity-60">{t("ab_office", lang)}</div>
        <div className="mt-1 text-sm font-bold leading-snug">
          3rd floor, 272 Than Thip 3 Alley
        </div>
        <div className="text-sm leading-snug">Phlabphla, Wang Thonglang</div>
        <div className="text-sm leading-snug">Bangkok 10310</div>
      </div>
    </div>
  );
}
