import type { Place } from "./types";
import STATIONS from "./stations.json";
import RIVER from "./river.json";

// Neighbourhood names read from the address itself: [English, patterns].
// Addresses come in Thai and English, so both spellings map to one name.
const AREAS: Record<string, Array<[string, RegExp]>> = {
  Bangkok: [
    ["Watthana", /วัฒนา|Watthana|Vadhana|Wattana/i],
    ["Khlong Toei", /คลองเตย|(Khlong|Klong) ?Toe?i|Khlongtoei/i],
    ["Bang Rak", /บางรัก|Bang ?Rak/i],
    ["Pathum Wan", /ปทุมวัน|Pathum ?wan/i],
    ["Phra Nakhon", /เขต ?พระนคร|แขวง.* พระนคร|Phra Nakhon(?! Si)/i],
    ["Ratchathewi", /ราชเทวี|Ratchathewi|Rajthevee/i],
    ["Sathon", /เขต ?สาทร|Sathon (District|Bangkok)|Khet Sathon|สาทร กรุงเทพ/i],
    ["Bang Kho Laem", /บางคอแหลม|Bang Kho ?Laem/i],
    ["Chatuchak", /จตุจักร|Chatuchak/i],
    ["Din Daeng", /เขต ?ดินแดง|Din Daeng/i],
    ["Phaya Thai", /พญาไท|Phaya Thai/i],
    ["Yan Nawa", /ยานนาวา|Yan ?nawa/i],
    ["Huai Khwang", /ห้วยขวาง|Huai Khwang|Huay Kwang/i],
    ["Samphanthawong", /สัมพันธวงศ์|Samphanthawong/i],
    ["Pom Prap Sattru Phai", /ป้อมปราบ|Pom Prap/i],
    ["Thon Buri", /เขต ?ธนบุรี|Thon ?buri(?! Rd)/i],
    ["Khlong San", /คลองสาน|Khlong San(?! Sai)/i],
    ["Phra Khanong", /เขต ?พระโขนง|Khet Phra Khanong|Phra Khanong,? Bangkok/i],
    ["Bang Na", /เขต ?บางนา|Khet Bang ?Na|Bang Na,? Bangkok/i],
    ["Suan Luang", /สวนหลวง|Suan Luang/i],
    ["Prawet", /ประเวศ|Prawet/i],
    ["Taling Chan", /ตลิ่งชัน|Taling ?chan/i],
    ["Phasi Charoen", /ภาษีเจริญ|Phasi Charoen/i],
    ["Bang Kapi", /เขต ?บางกะปิ|Khet Bang Kapi|Bang Kapi District/i],
    ["Lat Phrao", /เขต ?ลาดพร้าว|Khet Lat Phrao|Lat Phrao District/i],
    ["Bangkok Noi", /บางกอกน้อย|Bangkok ?Noi/i],
    ["Bang Phlat", /บางพลัด|Bang Phlat/i],
    ["Bang Khen", /บางเขน|Bang Khen/i],
    ["Lak Si", /หลักสี่|Lak ?si/i],
    ["Dusit", /เขต ?ดุสิต|Khet Dusit|Dusit District/i],
  ],
  Phuket: [
    ["Patong", /ป่าตอง|Pa ?tong/i],
    ["Karon and Kata", /กะรน|Karon|Kata\b/i],
    ["Kamala", /กมลา|Kamala/i],
    ["Cherng Talay and Bang Tao", /เชิงทะเล|(Choeng|Cherng) ?Tha?lay?e?|Bang ?tao|Surin Beach/i],
    ["Rawai", /ราไวย์|Rawai/i],
    ["Chalong", /ฉลอง|Chalong/i],
    ["Phuket Town", /ตลาดใหญ่|ตลาดเหนือ|Talat (Yai|Nuea)/i],
    ["Wichit", /วิชิต|Wichit/i],
    ["Kathu", /กะทู้|Kathu/i],
    ["Ratsada", /รัษฎา|รัษฏา|Ratsada/i],
  ],
  "Chiang Mai": [
    ["Old City", /ศรีภูมิ|พระสิงห์|S(r?)i Phum|Phra Sing/i],
    ["Chang Khlan and Night Bazaar", /ช้างคลาน|Chang Kh?lan/i],
    ["Chang Moi", /ช้างม่อย|Chang Moi/i],
    ["Nimman and Suthep", /สุเทพ|Su ?thep|Nimman/i],
    ["Chang Phueak", /ช้างเผือก|Chang Phu?ea?k/i],
    ["Hai Ya and Wua Lai", /หายยา|Hai ?ya/i],
    ["Wat Ket and Riverside", /วัดเกต|Wat Ket/i],
    ["Pa Daet", /ป่าแดด|Pa Daet/i],
  ],
  Pattaya: [
    ["Jomtien", /จอมเทียน|Jomtien/i],
    ["Nong Prue", /หนองปรือ|Nong Pru/i],
    ["Pattaya City", /เมืองพัทยา|Pattaya City|Muang Pattaya/i],
  ],
};

export function areaOf(place: Pick<Place, "city" | "address">): string | null {
  const a = place.address || "";
  if (!a) return null;
  return AREAS[place.city]?.find(([, re]) => re.test(a))?.[0] ?? null;
}

type Pt = [number, number];
const RIVER_SEGMENTS: Array<[Pt, Pt]> = (RIVER as Pt[][]).flatMap((w) => w.slice(1).map((p, i) => [w[i], p] as [Pt, Pt]));
const side = (a: Pt, b: Pt, c: Pt) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));

// A station on the far bank of the Chao Phraya is close on the map only.
function acrossRiver(a: Pt, b: Pt): boolean {
  return RIVER_SEGMENTS.some(([p, q]) => side(a, b, p) !== side(a, b, q) && side(p, q, a) !== side(p, q, b));
}

// Rail stations and the river line from OpenStreetMap (ODbL), January 2027. Straight-line.
export function nearestStation(place: Pick<Place, "lat" | "lng">): { name: string; meters: number } | null {
  if (place.lat == null || place.lng == null) return null;
  const cos = Math.cos((place.lat * Math.PI) / 180);
  let best: { name: string; meters: number } | null = null;
  for (const [system, name, lat, lng] of STATIONS as Array<[string, string, number, number]>) {
    const m = 111_200 * Math.hypot(lat - place.lat, (lng - place.lng) * cos);
    if (m <= 1000 && (!best || m < best.meters) && !acrossRiver([place.lat, place.lng], [lat, lng])) best = { name: `${system} ${name}`, meters: m };
  }
  return best && { name: best.name, meters: Math.max(50, Math.round(best.meters / 50) * 50) };
}
