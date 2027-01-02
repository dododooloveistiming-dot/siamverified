import type { Lang } from "./types";

/**
 * Prices shown under a cost FAQ. Every row needs a source that was opened on
 * PRICES_CHECKED; when re-checking, update the rows and the date together.
 * Names and amounts are the same in every language, only the label changes.
 */
export const PRICES_CHECKED = "2027-01-02";

type Label = Record<Lang, string>;
const L = (en: string, ko: string, th: string, zh: string, ja: string, ar: string, id: string, vi: string): Label =>
  ({ en, ko, th, zh, ja, ar, id, vi } as Label);

const session = L("one session", "1회 수업", "เรียนหนึ่งครั้ง", "单次课", "1回", "حصة واحدة", "satu sesi", "một buổi");
const month = L("one month of training", "한 달 훈련", "ฝึกหนึ่งเดือน", "训练一个月", "1か月の練習", "تدريب لمدة شهر", "latihan satu bulan", "tập một tháng");
const massage60 = L("Thai massage, 60 min", "타이 마사지 60분", "นวดไทย 60 นาที", "泰式按摩 60 分钟", "タイマッサージ60分", "تدليك تايلاندي 60 دقيقة", "pijat Thailand 60 menit", "mát xa Thái 60 phút");
const foot45 = L("foot massage, 45 min", "발 마사지 45분", "นวดเท้า 45 นาที", "足部按摩 45 分钟", "フットマッサージ45分", "تدليك القدمين 45 دقيقة", "pijat kaki 45 menit", "mát xa chân 45 phút");
const aroma60 = L("aromatherapy, 60 min", "아로마 마사지 60분", "นวดอโรมา 60 นาที", "香薰按摩 60 分钟", "アロマ60分", "تدليك عطري 60 دقيقة", "aromaterapi 60 menit", "mát xa hương liệu 60 phút");
const oil60 = L("warm oil massage, 60 min", "웜 오일 마사지 60분", "นวดน้ำมันอุ่น 60 นาที", "热油按摩 60 分钟", "温かいオイル60分", "تدليك بالزيت الدافئ 60 دقيقة", "pijat minyak hangat 60 menit", "mát xa dầu nóng 60 phút");
const days6 = L("6 days, room and food included", "6일, 숙식 포함", "6 วัน รวมที่พักและอาหาร", "6 天，含食宿", "6日間、宿泊・食事込み", "6 أيام مع السكن والطعام", "6 hari, termasuk kamar dan makan", "6 ngày, gồm chỗ ở và bữa ăn");
const nights3 = L("3 nights, per person", "3박, 1인", "3 คืน ต่อคน", "3 晚，每人", "3泊、1人", "3 ليالٍ للشخص", "3 malam, per orang", "3 đêm, mỗi người");
const nights5 = L("5 nights, per person", "5박, 1인", "5 คืน ต่อคน", "5 晚，每人", "5泊、1人", "5 ليالٍ للشخص", "5 malam, per orang", "5 đêm, mỗi người");
const fast = (d: string) => L(`fasting, ${d} days, room extra`, `단식 ${d}일, 숙박 별도`, `อดอาหาร ${d} วัน ไม่รวมที่พัก`, `断食 ${d} 天，不含住宿`, `断食${d}日、宿泊別`, `صيام ${d} أيام دون السكن`, `puasa ${d} hari, tanpa kamar`, `nhịn ăn ${d} ngày, chưa gồm phòng`);
const dayPass = L("day pass", "일일권", "บัตรรายวัน", "日票", "1日利用", "بطاقة يومية", "tiket harian", "vé ngày");
const deskMonth = L("one month, from", "한 달, 최저", "หนึ่งเดือน เริ่มต้น", "一个月，起", "1か月、最低", "شهر، ابتداءً من", "satu bulan, mulai", "một tháng, từ");
const cooking = L("group class", "그룹 수업", "คลาสกลุ่ม", "小组课程", "グループクラス", "حصة جماعية", "kelas grup", "lớp nhóm");
const ytt = L("200-hour course", "200시간 과정", "คอร์ส 200 ชั่วโมง", "200 小时课程", "200時間コース", "دورة 200 ساعة", "kursus 200 jam", "khóa 200 giờ");
const openWater = (agency: string) => L(`Open Water, ${agency}`, `오픈워터, ${agency}`, `Open Water, ${agency}`, `开放水域，${agency}`, `オープンウォーター、${agency}`, `Open Water، ${agency}`, `Open Water, ${agency}`, `Open Water, ${agency}`);
const trip = (d: string) => L(`Similan, ${d} days`, `시밀란 ${d}일`, `สิมิลัน ${d} วัน`, `斯米兰 ${d} 天`, `シミラン${d}日間`, `سيميلان ${d} أيام`, `Similan ${d} hari`, `Similan ${d} ngày`);
const perDay = L("Thai boats, starting price per day", "태국 배, 하루 시작가", "เรือในไทย ราคาเริ่มต้นต่อวัน", "泰国船只，每日起价", "タイの船、1日の最低料金", "قوارب تايلاند، السعر اليومي الابتدائي", "kapal Thailand, harga awal per hari", "tàu Thái Lan, giá khởi điểm mỗi ngày");
const parkFee = L("Similan park entry, plus ฿200 per diving day", "시밀란 공원 입장료, 다이빙하는 날마다 200밧 추가", "ค่าเข้าอุทยานสิมิลัน บวก ฿200 ต่อวันที่ดำน้ำ", "斯米兰公园门票，每个潜水日另加 ฿200", "シミラン公園入園料、ダイビング1日ごとに฿200追加", "دخول متنزه سيميلان، مع ฿200 لكل يوم غوص", "tiket taman Similan, ditambah ฿200 per hari menyelam", "vé công viên Similan, cộng ฿200 mỗi ngày lặn");
const train = L("Suvarnabhumi to Phaya Thai", "수완나품–파야타이", "สุวรรณภูมิ–พญาไท", "素万那普至帕亚泰", "スワンナプーム〜パヤータイ", "سوفارنابومي إلى فايا تاي", "Suvarnabhumi ke Phaya Thai", "Suvarnabhumi đến Phaya Thai");
const retreat10 = L("10-day retreat", "10일 수련회", "รีทรีต 10 วัน", "10 天静修", "10日間のリトリート", "خلوة لمدة 10 أيام", "retret 10 hari", "khóa 10 ngày");

export interface PriceRow { name: string; label: Label; price: string; url: string }
const r = (name: string, label: Label, price: string, url: string): PriceRow => ({ name, label, price, url });

const GUIDE_TAO = "https://www.visitthailandtoday.com/guides/koh-tao-diving";
const MANOP = "https://www.manopgym.com/", TIGER = "https://www.tigermuaythai.com/prices", FAIRTEX = "https://fairtextrainingcenter.com/prices/";
const CCARE = r("CCare", massage60, "฿300+", "https://www.ccarebangkokmassage.com/");
const HANSAR = "https://hansarhotels.com/facilities/hansar-thai-wellness/", RELAX = "https://letsrelaxspa.com/", HEAVENA = "https://heavenawellness.com/";
const SANCTUARY = "https://www.thesanctuarythailand.com/", SUANSATI = "https://www.suansati.com/", KAMALAYA = "https://kamalaya.com/", HIVE = "https://thehive.com/thailand/";
const muayThai = [r("Manop Gym, Chiang Mai", session, "฿400", MANOP), r("Fairtex, Pattaya", session, "฿800", FAIRTEX)];
const muayThaiMonth = [r("Manop Gym, Chiang Mai", month, "฿10,000", MANOP), r("Tiger Muay Thai, Phuket", month, "฿13,500–฿16,800 + 7% VAT", TIGER), r("Fairtex, Pattaya", month, "฿16,500", FAIRTEX)];
const massages = [CCARE, r("Hansar", massage60, "฿790", HANSAR), r("White Wood Green", massage60, "฿1,200", "https://whitewoodgreen.com/location/yenakart/")];
const oils = [r("Hansar", aroma60, "฿1,100", HANSAR), r("Let's Relax", oil60, "฿1,600", RELAX), r("Heavena", oil60, "฿1,700", HEAVENA)];
const foot = r("Let's Relax", foot45, "฿650", RELAX);
const classes = [r("Tom Yum Thai, Chiang Mai", cooking, "฿750–฿950", "https://tomyumthaicooking.com/"), r("Asia Scenic, Chiang Mai", cooking, "฿1,000", "https://www.asiascenic.com/"), r("The Rice Barn, Chiang Mai", cooking, "฿900–฿1,690", "https://thericebarnthaicookingfarm.com/"), r("Zabb E Lee, Chiang Mai", cooking, "฿1,400", "https://zabb-elee-cooking.com/")];
const fasting = [r("The Sanctuary, Koh Phangan", fast("3.5"), "฿25,800", SANCTUARY), r("The Sanctuary, Koh Phangan", fast("7.5"), "฿44,600", SANCTUARY)];
const kamalaya = [r("Kamalaya, Koh Samui", nights3, "฿96,316", KAMALAYA), r("Kamalaya, Koh Samui", nights5, "฿151,744", KAMALAYA)];
const desks = [r("the Hive Thonglor", dayPass, "฿360", HIVE), r("Atlas Workspace Asoke", dayPass, "฿380", "https://atlasworkspace.io/"), r("Common Ground, CentralWorld", dayPass, "฿450", "https://www.commonground.work/thailand/central-world/"), r("The Urban Office", dayPass, "฿600", "https://www.theurbanoffice.com/"), r("Atlas Workspace Asoke", deskMonth, "฿4,800", "https://atlasworkspace.io/"), r("Common Ground, CentralWorld", deskMonth, "฿5,500", "https://www.commonground.work/thailand/central-world/")];

const ROWS: Record<string, PriceRow[]> = {
  "how-much-does-muay-thai-cost-thailand": [...muayThai, ...muayThaiMonth],
  "muay-thai-trip-how-long": [...muayThai, ...muayThaiMonth],
  "yoga-retreat-thailand-cost": [r("Suan Sati, Chiang Mai", days6, "฿16,500+", SUANSATI), ...kamalaya],
  "padi-cost-thailand": [r("Carabao Diving", openWater("SSI"), "฿9,900", "https://carabaodivingkohtao.com/"), r("Ban's Diving", openWater("PADI"), "฿11,000", GUIDE_TAO), r("Go Diving Koh Tao", openWater("SSI"), "฿11,500", "https://www.godivingkohtao.com/"), r("Sairee Cottage", openWater("PADI"), "฿12,000", GUIDE_TAO), r("Black Turtle", openWater("PADI"), "฿13,500", "https://www.blackturtledive.com/?p=443")],
  "liveaboard-thailand-cost": [r("Wicked Diving", trip("3"), "US$595", "https://www.wickeddiving.com/similan-islands-liveaboard/"), r("Wicked Diving", trip("6"), "US$995", "https://www.wickeddiving.com/similan-islands-liveaboard/"), r("LiveAboard.com", perDay, "฿4,636–฿6,217", "https://www.liveaboard.com/diving/thailand"), r("LiveAboard.com", parkFee, "฿500", "https://www.liveaboard.com/diving/thailand")],
  "thai-cooking-class-price": classes,
  "half-day-vs-full-day-thai-cooking": classes,
  "detox-thailand-cost": [...fasting, ...kamalaya],
  "best-wellness-retreats-thailand": [...fasting, ...kamalaya],
  "kamalaya-vs-chiva-som": kamalaya,
  "best-coworking-bangkok": desks,
  "coworking-day-pass-thailand": desks,
  "korean-friendly-massage-thailand": [...massages, ...oils, foot],
  "thai-oil-massage-vs-aromatherapy": [...massages, ...oils, foot],
  "thailand-wellness-trip-daily-budget": [...massages.slice(0, 2), ...muayThai, ...classes.slice(0, 2), desks[0]],
  "yoga-teacher-training-thailand": [r("Suan Sati, Chiang Mai", ytt, "US$3,150+", SUANSATI), r("Yoga Ayurveda, Bangkok", ytt, "US$2,200–3,000", "https://yogaayurvedaschool.com/thailand/")],
  "silent-meditation-retreat-thailand-beginner": [r("Suan Mokkh, Chaiya", retreat10, "฿2,000", "https://suanmokkh-idh.org/idh-registration.html")],
  "thailand-airport-to-wellness-destinations": [r("Airport Rail Link", train, "฿45", "https://www.seat61.com/Thailand.htm")],
};

/** Pages that state a rule or a price in the text and need their source shown. */
const SOURCES: Record<string, Array<[string, string]>> = {
  "thailand-visa-long-stay-wellness": [
    ["Nation Thailand", "https://nationthailand.com/news/tourism/40070511"],
    ["Visit Thailand Today", "https://www.visitthailandtoday.com/guides/thailand-visa-extension"],
    ["DTV, Ministry of Foreign Affairs (PDF)", "https://image.mfa.go.th/mfa/0/xJ3BrCz2xe/DTV_Infographic.pdf"],
  ],
  "muay-thai-stadium-lumpinee-vs-rajadamnern": [
    ["Visit Thailand Today", "https://www.visitthailandtoday.com/guides/muay-thai-fights-thailand"],
    ["Thaiest", "https://thaiest.com/blog/muay-thai-bangkok-tickets"],
  ],
};

export const faqPrices = (slug: string): PriceRow[] => ROWS[slug] ?? [];
export const faqSources = (slug: string): Array<[string, string]> => SOURCES[slug] ?? [];

export const PRICE_HEADING = L("Prices we found", "확인한 가격", "ราคาที่เราพบ", "我们查到的价格", "確認できた料金", "الأسعار التي وجدناها", "Harga yang kami temukan", "Giá chúng tôi tìm được");
export const SOURCE_HEADING = L("Sources", "출처", "แหล่งข้อมูล", "来源", "出典", "المصادر", "Sumber", "Nguồn");
/** Followed by the date. */
export const PRICE_NOTE = L(
  "Each name links to its source. Prices change, so confirm before you pay. Checked:",
  "이름을 누르면 출처가 열립니다. 가격은 바뀔 수 있으니 결제 전에 확인하세요. 확인한 날짜:",
  "กดที่ชื่อเพื่อดูแหล่งข้อมูล ราคาอาจเปลี่ยน โปรดยืนยันก่อนจ่ายเงิน ตรวจสอบเมื่อ:",
  "点击名称可查看来源。价格会变动，付款前请确认。核对日期：",
  "名前から出典を開けます。料金は変わるため、支払い前に確認してください。確認日：",
  "اضغط على الاسم لفتح المصدر. الأسعار تتغير، فتأكد قبل الدفع. تاريخ التحقق:",
  "Ketuk nama untuk membuka sumbernya. Harga bisa berubah, jadi pastikan sebelum membayar. Diperiksa:",
  "Nhấn vào tên để mở nguồn. Giá có thể thay đổi, hãy xác nhận trước khi trả tiền. Kiểm tra ngày:",
);
