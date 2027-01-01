import type { Lang, Place } from "@/lib/types";
import { t, tf } from "@/lib/i18n";

// What the public record did and did not show for this venue, side by side.
// Gaps are listed rather than hidden: that is the page's main use.
export default function ConfirmBlock({ place, lang, hasHours }: { place: Place; lang: Lang; hasHours: boolean }) {
  const b = place.source_badges;
  const rows: Array<[string, boolean]> = [
    [t("address_label", lang), !!place.address],
    [t("phone_label", lang), !!place.phone],
    [t("website_label", lang), !!place.website],
    [t("hours", lang), hasHours],
    [t("cb_price", lang), place.price_min_thb > 0],
    [t("cb_rating", lang), place.rating != null],
    [t("cb_talk", lang), b.google_reviews + b.reddit + b.naver + b.pantip > 0],
  ];
  const date = place.checked_on
    ? new Intl.DateTimeFormat(lang === "ar" ? "ar-u-nu-latn" : lang === "th" ? "th-u-ca-gregory" : lang, { year: "numeric", month: "long" }).format(new Date(place.checked_on))
    : null;
  return (
    <section className="mt-6 rounded-2xl border border-ink-100 bg-white p-5 dark:border-ink-800 dark:bg-ink-900">
      <h2 className="text-lg font-bold">{t("cb_title", lang)}</h2>
      {date && <p className="mt-1 text-sm muted">{tf("cb_checked", lang, { date })}</p>}
      <dl className="mt-3 grid grid-cols-1 gap-x-8 text-sm sm:grid-cols-2">
        {rows.map(([label, ok]) => (
          <div key={label} className="flex items-center justify-between gap-3 border-b border-ink-100 py-2.5 dark:border-ink-800">
            <dt>{label}</dt>
            <dd className={ok ? "font-semibold text-emerald-700 dark:text-emerald-400" : "muted"}>
              {ok ? `✓ ${t("cb_yes", lang)}` : `– ${t("cb_no", lang)}`}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
