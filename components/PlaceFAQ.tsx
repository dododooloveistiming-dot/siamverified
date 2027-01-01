export type FAQItem = { q: string; a: string };

// <details> keeps every answer in the HTML, open or not.
export default function PlaceFAQ({ items }: { items: FAQItem[] }) {
  if (items.length === 0) return null;
  return (
    <ul className="divide-y divide-ink-100 rounded-2xl border border-ink-100 bg-white dark:divide-ink-800 dark:border-ink-800 dark:bg-ink-900">
      {items.map((it, i) => (
        <li key={i}>
          <details open={i === 0} className="group">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-3 px-4 py-4 transition hover:bg-ink-50/50 dark:hover:bg-ink-800/30 [&::-webkit-details-marker]:hidden">
              <span className="text-sm font-bold leading-snug">{it.q}</span>
              <span aria-hidden="true" className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-ink-100 text-xs font-bold transition group-open:rotate-45 group-open:bg-emerald-500 group-open:text-white dark:bg-ink-800">
                +
              </span>
            </summary>
            <div className="px-4 pb-4 text-sm leading-relaxed text-ink-700 dark:text-ink-300">
              {it.a.split("\n").map((line, j) => (
                <p key={j} className={j > 0 ? "mt-2" : ""}>{line}</p>
              ))}
            </div>
          </details>
        </li>
      ))}
    </ul>
  );
}
