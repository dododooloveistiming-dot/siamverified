/** A text cut to the whole sentences that fit. */
export const metaSentences = (text: string, max = 160) => metaText(text.split(/(?<=[.!?])\s+|(?<=[。？！])/), max);

/** Whole sentences up to `max` characters; search results cut the rest. */
export function metaText(sentences: Array<string | false | null | undefined>, max = 160): string {
  let out = "";
  for (const s of sentences) {
    if (!s) continue;
    const next = out ? `${out} ${s}` : s;
    if (next.length > max) break;
    out = next;
  }
  return out || `${String(sentences.find(Boolean) ?? "").slice(0, max - 1)}…`;
}
