import type { Place } from "./types";
import { areaOf, nearestStation } from "./area";
import { monthYear } from "./dates";

// Korean posts are written from the current listing data on every build. The
// generator's own text (posts_ko.json) quoted Google reviews, unconfirmed
// prices and booking help that does not exist, so none of it is published.

export type PostPick = { place: Place; naver: number };

function facts(p: Place): { yes: string[]; no: string[] } {
  const all: Array<[string, boolean]> = [
    ["주소", !!p.address],
    ["전화", !!p.phone],
    ["웹사이트", !!p.website],
    ["영업시간", (p.opening_hours_json || "").length > 5],
    ["가격", p.price_min_thb > 0],
  ];
  return { yes: all.filter(([, ok]) => ok).map(([k]) => k), no: all.filter(([, ok]) => !ok).map(([k]) => k) };
}

function entry({ place: p, naver }: PostPick, i: number): string {
  const station = nearestStation(p);
  const { yes, no } = facts(p);
  const where = [areaOf(p), p.city].filter(Boolean).join(", ");
  return [
    `### ${i + 1}. ${p.name}`,
    `- 공개 근거 점수 ${p.trust_score}/100${p.rating != null ? ` · 구글 평점 ★${p.rating.toFixed(1)}` : ""}${naver ? ` · 네이버 글 ${naver}건` : ""}`,
    ...(where || station ? [`- 위치: ${[where, station && `${station.name}에서 직선 약 ${station.meters}m`].filter(Boolean).join(" · ")}`] : []),
    ...(p.founding_year ? [`- ${p.founding_year}년부터 웹사이트 기록이 있습니다`] : []),
    ...(yes.length ? [`- 확인된 정보: ${yes.join(", ")}`] : []),
    ...(no.length ? [`- 확인하지 못한 정보: ${no.join(", ")}`] : []),
    `- [주소와 연락처 보기](/ko/place/${p.slug}/)`,
  ].join("\n");
}

export function blogBody(post: { city_ko: string; niche: string; niche_ko: string; audience: string }, picks: PostPick[], listed: number): string {
  const places = picks.map((x) => x.place);
  const count = (f: (p: Place) => boolean) => places.filter(f).length;
  const near = count((p) => !!nearestStation(p));
  const dates = places.map((p) => p.checked_on).filter((d): d is string => !!d).sort();
  const when = dates.length ? monthYear(dates[dates.length - 1], "ko") : "2026년 5월";
  const intro = post.audience === "naver"
    ? `네이버 블로그나 카페 글에서 이름이 확인된 ${post.city_ko} ${post.niche_ko} ${picks.length}곳입니다. 네이버에서 찾은 글이 많은 순서입니다.`
    : post.audience !== "best"
    ? `${post.city_ko} ${post.niche_ko} ${picks.length}곳을 공개 근거 점수 순으로 적었습니다.`
    : `${post.city_ko} ${post.niche_ko} ${picks.length}곳을 공개 근거 점수 순으로 정리했습니다. 등록된 ${listed}곳 가운데 공개 정보가 충분한 곳만 골랐습니다.`;
  return [
    intro,
    `점수는 온라인에서 확인되는 공개 자료가 얼마나 많은지를 뜻합니다. 서비스가 좋다는 평가가 아닙니다. 직접 방문하거나 허가증을 확인하지는 않았습니다.`,
    `## 한눈에 보기`,
    [
      `- 전화번호가 확인된 곳: ${count((p) => !!p.phone)}/${places.length}`,
      `- 웹사이트가 확인된 곳: ${count((p) => !!p.website)}/${places.length}`,
      `- 영업시간이 확인된 곳: ${count((p) => (p.opening_hours_json || "").length > 5)}/${places.length}`,
      ...(near ? [`- BTS·MRT 등 역에서 직선 1km 안: ${near}/${places.length}`] : []),
    ].join("\n"),
    `## 업소 목록`,
    ...picks.map(entry),
    `## 가기 전에 확인하세요`,
    [
      `- 구글 정보는 ${when}에 모았습니다. 영업시간과 가격은 바뀌었을 수 있으니 매장에 먼저 물어보세요.`,
      `- 가격표를 직접 확인하지 못한 곳은 가격을 싣지 않았습니다.`,
      `- 인스타그램에서 본 곳이라면 [계정으로 확인하기](/ko/verify/)에서 찾아보세요.`,
    ].join("\n"),
    `## 순서는 어떻게 정했나요?`,
    `돈을 받고 순서를 정하지 않습니다. 계산 방법은 [점수 계산 방법](/ko/trust/)에 있습니다. 전체 목록은 [${post.niche_ko} 목록](/ko/c/${post.niche}/)에서 볼 수 있습니다.`,
  ].join("\n\n");
}
