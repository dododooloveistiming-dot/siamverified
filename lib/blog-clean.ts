// The generated Korean posts still promise an inquiry form, translation help
// and Klook booking, none of which exist now. Rewritten on load so the next
// run of the post generator is covered too.
const PICKS =
  "돈을 받고 순위를 정하지 않습니다. 구글 평점과 후기 수, 그 밖의 공개 자료를 합친 점수 순서이며, 구글 정보는 2026년 5월에 모았습니다.";
const CONTACT =
  "각 장소 페이지에 있는 전화번호나 웹사이트로 매장에 직접 문의하세요. Verified Thai는 예약을 받지 않습니다.";

export function cleanPostBody(md: string, postExists: (slug: string) => boolean, placeExists: (slug: string) => boolean): string {
  const out = md
    // Quoted Google reviews
    .replace(/^ *> .*\n?/gm, "")
    .replace(/### Klook[^\n]*\n+(?:(?!#)[^\n]*\n*)*/g, "")
    .replace(/(### 어떻게 예약[^\n]*\n+)[^\n]*/g, `$1${CONTACT}`)
    .replace(/우리는 광고비를 받지 않습니다[^\n]*/g, PICKS)
    .replace(/위 \d+곳 중 마음에[^\n]*/g, CONTACT)
    .replace(/상세 보기 & 무료 inquiry/g, "상세 보기")
    .replace(/ [·—] ⚡ Klook 예약/g, "")
    .replace(/ 한국 동급 가격의[^.\n]*수준이에요\./g, "")
    .replace(/,? ?(시즌[^.\n]*있으니) inquiry[^.\n]*\./g, " $1 매장에 가격을 확인하세요.")
    .replace(/ ?[^.\n>|#*]*inquiry[^.\n]*\./gi, "")
    .replace(/\[([^\]]+)\]\(\/ko\/blog\/([^/)]+)\/?\)/g, (m, label: string, slug: string) => (postExists(slug) ? m : label));
  // Picks that are no longer listed lose the whole entry, not just the link.
  return out
    .split(/\n(?=\*\*\d+\. )/)
    .filter((block) => {
      const m = /^\*\*\d+\. [\s\S]*?\(\/ko\/place\/([^/)]+)\/?\)/.exec(block);
      return !m || placeExists(m[1]);
    })
    .join("\n")
    .replace(/\[([^\]]+)\]\(\/ko\/place\/([^/)]+)\/?\)/g, (m, label: string, slug: string) => (placeExists(slug) ? m : label));
}
