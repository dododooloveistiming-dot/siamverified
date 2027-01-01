import Link from "next/link";
import type { Lang, Place } from "@/lib/types";
import { nicheName, NICHE_META } from "@/lib/types";
import { tf } from "@/lib/i18n";

export default function NearbyPlaces({ items, name, lang }: { items: Array<{ place: Place; km: number }>; name: string; lang: Lang }) {
  if (items.length === 0) return null;
  return (
    <section className="mt-10">
      <h2 className="mb-3 text-lg font-bold">{tf("nb_title", lang, { name })}</h2>
      <ul className="grid gap-2 sm:grid-cols-2">
        {items.map(({ place: p, km }) => (
          <li key={p.id}>
            <Link
              href={`/${lang}/place/${p.slug}/`}
              className="flex min-h-[56px] items-center gap-3 rounded-xl border border-ink-100 bg-white px-4 py-3 transition hover:border-emerald-400 dark:border-ink-800 dark:bg-ink-900"
            >
              <span className="text-xl" aria-hidden="true">{NICHE_META[p.niche].emoji}</span>
              <span className="min-w-0 flex-1">
                <span className="line-clamp-1 text-sm font-semibold">{p.name}</span>
                <span className="text-xs muted">{nicheName(p.niche, lang)}</span>
              </span>
              <span className="shrink-0 text-sm tabular-nums muted">
                {km < 1 ? `${Math.max(50, Math.round(km * 20) * 50)} m` : `${km.toFixed(1)} km`}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
