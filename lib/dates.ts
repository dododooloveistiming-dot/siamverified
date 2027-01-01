import type { Lang } from "./types";

export function monthYear(date: string, lang: Lang): string {
  const locale = lang === "ar" ? "ar-u-nu-latn" : lang === "th" ? "th-u-ca-gregory" : lang;
  return new Intl.DateTimeFormat(locale, { year: "numeric", month: "long" }).format(new Date(date));
}
