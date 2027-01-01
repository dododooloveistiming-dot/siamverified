import type { Lang } from "@/lib/types";

const LOOKUP = "https://spa-services.hss.moph.go.th/permit/spa/establishment";
const SRC = {
  lookup: { href: LOOKUP, en: "Department of Health Service Support: spa and massage permit lookup (Thai)", ko: "태국 보건서비스지원국: 스파·마사지 허가 조회 (태국어)" },
  renew: { href: "https://prd.go.th/main/article/3ebddd3d-b2d5-4998-991b-03a04153c197", en: "Government Public Relations Department: online permit services (Thai)", ko: "태국 정부 홍보국: 온라인 허가 업무 안내 (태국어)" },
  fee: { href: "https://thailand.go.th/event-detail/001_07_003-2", en: "Thai government portal: health establishment licence fees", ko: "태국 정부 포털: 건강시설 허가 수수료" },
  fraud: { href: "https://www.thailand.go.th/event-detail/001_04_059", en: "Thai government portal: tourist fraud measures", ko: "태국 정부 포털: 관광객 사기 대책" },
  ukSafety: { href: "https://www.gov.uk/foreign-travel-advice/thailand/safety-and-security", en: "UK government: Thailand safety advice", ko: "영국 정부: 태국 안전 안내 (영어)" },
  ukHelp: { href: "https://www.gov.uk/foreign-travel-advice/thailand/getting-help", en: "UK government: getting help in Thailand", ko: "영국 정부: 태국 긴급 연락처 (영어)" },
};
type Src = keyof typeof SRC;
type Block = { h: string; p?: string[]; list?: string[]; src?: Src[] };

// Every statement about licences, scams or phone numbers carries the official
// page it came from. Sources read on 1 January 2027.
const GUIDE: Partial<Record<Lang, { updated: string; sources: string; blocks: Block[] }>> = {
  en: {
    updated: "Sources read on 1 January 2027.",
    sources: "Source",
    blocks: [
      { h: "What we check, and what we don't", p: [
        "We read each venue's Google Maps listing for its address, phone number, website and hours, and search public posts on Reddit, Pantip, Naver and YouTube for its name. Each place page shows what we found, what we didn't, and the month we collected it.",
        "We do not visit venues and we do not check licences. A high score means a place has left a lot of public evidence. It does not mean the service is good or the business is licensed.",
      ] },
      { h: "How to check a spa or massage licence", p: [
        "Spas and health or beauty massage shops in Thailand need a health establishment licence. The Department of Health Service Support has a public lookup where you can search for one.",
      ], list: [
        "Ask the shop for the exact name on its licence. The sign outside may use a different name.",
        "Search that name in the department's lookup. The page is in Thai, so paste the Thai name or use your browser's translation.",
        "Compare the address in the result with the shop you are standing in. Chains may hold a separate licence for each branch.",
        "No result is not proof that a shop is illegal, since spelling varies. Ask to see the licence itself.",
      ], src: ["lookup", "fee", "renew"] },
      { h: "Overcharging and scams to know about", list: [
        "Taxis: Thai authorities name flat fees instead of the meter, and overpriced fares, as the most common taxi complaints.",
        "Tours: the same source lists overpriced packages, programmes changed after you pay, and poor service.",
        "Gems: it also warns about overpriced, low-quality or fake stones sold to tourists.",
        "Motorbike and jet-ski hire: the UK government advises against handing over your passport as a guarantee, because companies may hold it against claimed damage.",
      ], src: ["fraud", "ukSafety"] },
      { h: "Five checks before you pay", list: [
        "Does the phone number on Instagram or TikTok match the one on Google Maps?",
        "Does the map pin sit on a real street address, and do recent visitor photos show the same place?",
        "Have you got the total price in baht, and what it includes, in writing?",
        "Is the deposit going to an account in the business's name? If not, ask why.",
        "Do the cancellation terms say what happens if the venue cancels?",
      ] },
      { h: "If something goes wrong", p: [
        "Keep the messages, receipts and photos. The Tourist Police number is 1155, and they also have an app called Thailand Tourist Police. For an emergency call 191 for police or 1669 for an ambulance.",
      ], src: ["ukHelp"] },
    ],
  },
  ko: {
    updated: "출처 확인일: 2027년 1월 1일.",
    sources: "출처",
    blocks: [
      { h: "저희가 확인하는 것과 확인하지 않는 것", p: [
        "업체마다 구글 지도에서 주소, 전화번호, 웹사이트, 영업시간을 읽고, 레딧·판팁·네이버·유튜브에서 업체 이름이 나오는 공개 글을 찾습니다. 장소 페이지에는 찾은 것, 못 찾은 것, 정보를 모은 달을 함께 적습니다.",
        "직접 방문하거나 허가증을 확인하지는 않습니다. 점수가 높다는 것은 공개된 흔적이 많다는 뜻이며, 서비스가 좋거나 허가를 받았다는 뜻이 아닙니다.",
      ] },
      { h: "스파·마사지 허가 조회하는 법", p: [
        "태국의 스파와 건강·미용 마사지 업소는 건강시설 허가가 필요합니다. 보건서비스지원국이 운영하는 공개 조회 페이지에서 찾아볼 수 있습니다.",
      ], list: [
        "허가증에 적힌 정확한 상호를 물어보세요. 간판 이름과 다를 수 있습니다.",
        "조회 페이지에서 그 이름을 검색하세요. 태국어 페이지라서 태국어 상호를 붙여넣거나 브라우저 번역을 쓰면 됩니다.",
        "결과에 나온 주소가 지금 있는 매장과 같은지 보세요. 체인점은 지점마다 허가가 따로일 수 있습니다.",
        "검색되지 않는다고 바로 불법은 아닙니다. 표기가 다를 수 있으니 허가증을 직접 보여달라고 하세요.",
      ], src: ["lookup", "fee", "renew"] },
      { h: "알아둘 바가지와 사기", list: [
        "택시: 태국 정부는 미터기 대신 정액 요금을 부르는 것과 과한 요금을 가장 흔한 택시 피해로 꼽습니다.",
        "투어: 비싼 패키지, 결제 후 일정 변경, 수준 낮은 서비스도 같은 자료에 나옵니다.",
        "보석: 비싸거나 품질이 낮거나 가짜인 보석을 관광객에게 파는 경우도 있습니다.",
        "오토바이·제트스키 대여: 영국 정부는 여권을 보증으로 맡기지 말라고 안내합니다. 파손을 주장하며 여권을 돌려주지 않을 수 있기 때문입니다.",
      ], src: ["fraud", "ukSafety"] },
      { h: "돈 내기 전에 확인할 다섯 가지", list: [
        "인스타그램·틱톡의 전화번호가 구글 지도와 같은가요?",
        "지도 위치가 실제 주소이고, 최근 방문자 사진도 같은 곳인가요?",
        "총액(밧)과 포함 내역을 글로 받았나요?",
        "예약금 계좌가 업체 명의인가요? 아니라면 이유를 물어보세요.",
        "업체가 취소했을 때의 환불 조건이 적혀 있나요?",
      ] },
      { h: "문제가 생겼다면", p: [
        "대화 내용, 영수증, 사진을 보관하세요. 관광경찰 번호는 1155이고, Thailand Tourist Police 앱도 있습니다. 긴급 상황에서는 경찰 191, 구급차 1669로 전화하세요.",
      ], src: ["ukHelp"] },
    ],
  },
};

export default function VerifyGuide({ lang }: { lang: Lang }) {
  const g = GUIDE[lang];
  if (!g) return null;
  return (
    <div className="mt-12 space-y-10">
      {g.blocks.map((b) => (
        <section key={b.h}>
          <h2 className="text-xl font-bold">{b.h}</h2>
          {b.p?.map((x) => <p key={x} className="mt-3 leading-relaxed">{x}</p>)}
          {b.list && (
            <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed">
              {b.list.map((x) => <li key={x}>{x}</li>)}
            </ul>
          )}
          {b.src && (
            <p className="mt-3 text-sm muted">
              {g.sources}:{" "}
              {b.src.map((k, i) => (
                <span key={k}>
                  {i > 0 && " · "}
                  <a href={SRC[k].href} target="_blank" rel="noopener" className="text-emerald-700 underline dark:text-emerald-400">
                    {lang === "ko" ? SRC[k].ko : SRC[k].en}
                  </a>
                </span>
              ))}
            </p>
          )}
        </section>
      ))}
      <p className="text-sm muted">{g.updated}</p>
    </div>
  );
}
