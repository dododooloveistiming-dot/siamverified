import { hasArticles } from "@/lib/articles";
import { SITE, TRUST_SOURCES, t } from "@/lib/i18n";
import { OWNER_BACKEND } from "@/lib/features";
import type { Lang } from "@/lib/types";

export default function SiteFooter({ lang }: { lang: Lang }) {
  return (
    <footer className="mt-16 border-t border-ink-100 dark:border-ink-800">
      <div className="mx-auto max-w-6xl px-4 py-10 text-sm text-ink-600 dark:text-ink-400">
        {/* From our family — sibling sites */}
        <div className="mb-8">
          <div className="mb-3 text-xs uppercase tracking-wide font-bold text-ink-900 dark:text-ink-100">
            {t("ui_family", lang)}
          </div>
          <div className="grid gap-3 sm:grid-cols-3 text-xs">
            <a
              href={SITE.origin}
              className="block rounded-lg border border-ink-100 bg-white p-3 transition hover:border-emerald-400 dark:border-ink-800 dark:bg-ink-900"
            >
              <div className="font-bold text-ink-900 dark:text-ink-100">✅ Verified Thai</div>
              <div className="mt-1 leading-snug">
                Yoga · spa · muay thai · diving · cooking · coworking · wellness directory.
              </div>
              <div className="mt-1 text-xs uppercase tracking-wide opacity-60">{t("ui_here", lang)}</div>
            </a>
            <a
              href="https://thailandgolfguide.com"
              target="_blank"
              rel="noopener"
              className="block rounded-lg border border-ink-100 bg-white p-3 transition hover:border-emerald-400 dark:border-ink-800 dark:bg-ink-900"
            >
              <div className="font-bold text-ink-900 dark:text-ink-100">⛳ Thailand Golf Guide</div>
              <div className="mt-1 leading-snug">
                Independent reviews of Thai golf courses — booking, caddy, package deals.
              </div>
            </a>
            <a
              href="https://thaisupplyhub.com"
              target="_blank"
              rel="noopener"
              className="block rounded-lg border border-ink-100 bg-white p-3 transition hover:border-emerald-400 dark:border-ink-800 dark:bg-ink-900"
            >
              <div className="font-bold text-ink-900 dark:text-ink-100">🏭 Thai Supply Hub</div>
              <div className="mt-1 leading-snug">
                Verified Thai OEM/ODM suppliers — B2B sourcing directory.
              </div>
            </a>
          </div>
        </div>

        {/* Wiki / guides navigation */}
        <div className="mb-6 grid grid-cols-2 gap-4 text-xs sm:grid-cols-5">
          <div>
            <div className="mb-2 font-bold uppercase tracking-wide text-ink-700 dark:text-ink-300">{t("ui_cities", lang)}</div>
            <ul>
              <li><a href={`/${lang}/city/bangkok/`} className="inline-flex min-h-[32px] items-center hover:underline">🏙️ Bangkok</a></li>
              <li><a href={`/${lang}/city/chiang-mai/`} className="inline-flex min-h-[32px] items-center hover:underline">🏔️ Chiang Mai</a></li>
              <li><a href={`/${lang}/city/phuket/`} className="inline-flex min-h-[32px] items-center hover:underline">🏝️ Phuket</a></li>
              <li><a href={`/${lang}/city/pattaya/`} className="inline-flex min-h-[32px] items-center hover:underline">🏖️ Pattaya</a></li>
              <li><a href={`/${lang}/city/hua-hin/`} className="inline-flex min-h-[32px] items-center hover:underline">🌅 Hua Hin</a></li>
              <li><a href={`/${lang}/city/koh-samui/`} className="inline-flex min-h-[32px] items-center hover:underline">🌴 Koh Samui</a></li>
            </ul>
          </div>
          <div>
            <div className="mb-2 font-bold uppercase tracking-wide text-ink-700 dark:text-ink-300">{t("ui_guides", lang)}</div>
            <ul>
              <li><a href={lang === "en" ? "/en/c/yoga-pilates/bangkok/" : `/${lang}/guide/bangkok-yoga-pilates/`} className="inline-flex min-h-[32px] items-center hover:underline">Bangkok yoga</a></li>
              <li><a href={lang === "en" ? "/en/c/spa/phuket/" : `/${lang}/guide/phuket-spa/`} className="inline-flex min-h-[32px] items-center hover:underline">Phuket spa</a></li>
              <li><a href={lang === "en" ? "/en/c/muay-thai/chiang-mai/" : `/${lang}/guide/chiang-mai-muay-thai/`} className="inline-flex min-h-[32px] items-center hover:underline">Chiang Mai Muay Thai</a></li>
              <li><a href={lang === "en" ? "/en/c/spa/bangkok/" : `/${lang}/guide/bangkok-spa/`} className="inline-flex min-h-[32px] items-center hover:underline">Bangkok spa</a></li>
              <li><a href={`/${lang}/guide/bangkok-coworking/`} className="inline-flex min-h-[32px] items-center hover:underline">Bangkok coworking</a></li>
            </ul>
          </div>
          <div>
            <div className="mb-2 font-bold uppercase tracking-wide text-ink-700 dark:text-ink-300">{t("ui_compare", lang)}</div>
            <ul>
              <li><a href={`/${lang}/compare/bangkok-vs-chiang-mai/`} className="inline-flex min-h-[32px] items-center hover:underline">Bangkok vs Chiang Mai</a></li>
              <li><a href={`/${lang}/compare/phuket-vs-koh-samui/`} className="inline-flex min-h-[32px] items-center hover:underline">Phuket vs Koh Samui</a></li>
              <li><a href={`/${lang}/compare/bangkok-vs-phuket/`} className="inline-flex min-h-[32px] items-center hover:underline">Bangkok vs Phuket</a></li>
            </ul>
          </div>
          <div>
            <div className="mb-2 font-bold uppercase tracking-wide text-ink-700 dark:text-ink-300">FAQ</div>
            <ul>
              {hasArticles(lang) && <li><a href={`/${lang}/articles/`} className="inline-flex min-h-[32px] items-center hover:underline">{t("art_nav", lang)}</a></li>}
              <li><a href={`/${lang}/faq/`} className="inline-flex min-h-[32px] items-center hover:underline">{t("ui_all_faq", lang)}</a></li>
              <li><a href={`/${lang}/faq/padi-cost-thailand/`} className="inline-flex min-h-[32px] items-center hover:underline">PADI cost?</a></li>
              <li><a href={`/${lang}/faq/thai-massage-price/`} className="inline-flex min-h-[32px] items-center hover:underline">Thai massage price?</a></li>
              <li><a href={`/${lang}/faq/yoga-retreat-thailand-cost/`} className="inline-flex min-h-[32px] items-center hover:underline">Yoga retreat cost?</a></li>
            </ul>
          </div>
          <div>
            <div className="mb-2 font-bold uppercase tracking-wide text-ink-700 dark:text-ink-300">{SITE.name}</div>
            <ul>
              <li><a href={`/${lang}/about/`} className="inline-flex min-h-[32px] items-center hover:underline">{t("ui_about", lang)}</a></li>
              {OWNER_BACKEND && <li><a href="/dashboard" className="inline-flex min-h-[32px] items-center hover:underline">Claim your listing</a></li>}
              {OWNER_BACKEND && <li><a href="/auth/signin" className="inline-flex min-h-[32px] items-center hover:underline">Sign in</a></li>}
            </ul>
          </div>
        </div>

        {/* About / legal */}
        <div className="border-t border-ink-100 pt-6 dark:border-ink-800">
          <p className="max-w-3xl text-xs leading-relaxed">
            {t("footer_blurb", lang)}
          </p>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-x-4">
              <span>© {new Date().getFullYear()} {SITE.name}</span>
              {(["about", "contact", "privacy", "terms"] as const).map((p) => (
                <a key={p} href={`/${lang}/${p}/`} className="inline-flex min-h-[32px] items-center hover:underline">{t(`ft_${p}`, lang)}</a>
              ))}
            </div>
            <div>{t("ui_sources", lang)} {TRUST_SOURCES.join(" · ")}</div>
          </div>
        </div>
      </div>
    </footer>
  );
}
