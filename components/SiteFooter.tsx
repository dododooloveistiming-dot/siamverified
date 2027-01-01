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
            From our family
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
              <div className="mt-1 text-xs uppercase tracking-wide opacity-60">You are here</div>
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
            <div className="mb-2 font-bold uppercase tracking-wide text-ink-700 dark:text-ink-300">Cities</div>
            <ul className="space-y-1">
              <li><a href={`/${lang}/city/bangkok/`} className="hover:underline">🏙️ Bangkok</a></li>
              <li><a href={`/${lang}/city/chiang-mai/`} className="hover:underline">🏔️ Chiang Mai</a></li>
              <li><a href={`/${lang}/city/phuket/`} className="hover:underline">🏝️ Phuket</a></li>
              <li><a href={`/${lang}/city/pattaya/`} className="hover:underline">🏖️ Pattaya</a></li>
              <li><a href={`/${lang}/city/hua-hin/`} className="hover:underline">🌅 Hua Hin</a></li>
              <li><a href={`/${lang}/city/koh-samui/`} className="hover:underline">🌴 Koh Samui</a></li>
            </ul>
          </div>
          <div>
            <div className="mb-2 font-bold uppercase tracking-wide text-ink-700 dark:text-ink-300">Guides</div>
            <ul className="space-y-1">
              <li><a href={lang === "en" ? "/en/c/yoga-pilates/bangkok/" : `/${lang}/guide/bangkok-yoga-pilates/`} className="hover:underline">Bangkok yoga</a></li>
              <li><a href={lang === "en" ? "/en/c/spa/phuket/" : `/${lang}/guide/phuket-spa/`} className="hover:underline">Phuket spa</a></li>
              <li><a href={lang === "en" ? "/en/c/muay-thai/chiang-mai/" : `/${lang}/guide/chiang-mai-muay-thai/`} className="hover:underline">Chiang Mai Muay Thai</a></li>
              <li><a href={lang === "en" ? "/en/c/spa/bangkok/" : `/${lang}/guide/bangkok-spa/`} className="hover:underline">Bangkok spa</a></li>
              <li><a href={`/${lang}/guide/bangkok-coworking/`} className="hover:underline">Bangkok coworking</a></li>
            </ul>
          </div>
          <div>
            <div className="mb-2 font-bold uppercase tracking-wide text-ink-700 dark:text-ink-300">Compare</div>
            <ul className="space-y-1">
              <li><a href={`/${lang}/compare/bangkok-vs-chiang-mai/`} className="hover:underline">Bangkok vs Chiang Mai</a></li>
              <li><a href={`/${lang}/compare/phuket-vs-koh-samui/`} className="hover:underline">Phuket vs Koh Samui</a></li>
              <li><a href={`/${lang}/compare/bangkok-vs-phuket/`} className="hover:underline">Bangkok vs Phuket</a></li>
            </ul>
          </div>
          <div>
            <div className="mb-2 font-bold uppercase tracking-wide text-ink-700 dark:text-ink-300">FAQ</div>
            <ul className="space-y-1">
              <li><a href={`/${lang}/faq/`} className="hover:underline">All FAQs</a></li>
              <li><a href={`/${lang}/faq/padi-cost-thailand/`} className="hover:underline">PADI cost?</a></li>
              <li><a href={`/${lang}/faq/thai-massage-price/`} className="hover:underline">Thai massage price?</a></li>
              <li><a href={`/${lang}/faq/yoga-retreat-thailand-cost/`} className="hover:underline">Yoga retreat cost?</a></li>
            </ul>
          </div>
          <div>
            <div className="mb-2 font-bold uppercase tracking-wide text-ink-700 dark:text-ink-300">Business</div>
            <ul className="space-y-1">
              <li><a href={`/${lang}/about/`} className="hover:underline">About &amp; Contact</a></li>
              {OWNER_BACKEND && <li><a href="/dashboard" className="hover:underline">Claim your listing</a></li>}
              {OWNER_BACKEND && <li><a href="/auth/signin" className="hover:underline">Sign in</a></li>}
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
            <div>Sources: {TRUST_SOURCES.join(" · ")}</div>
          </div>
        </div>
      </div>
    </footer>
  );
}
