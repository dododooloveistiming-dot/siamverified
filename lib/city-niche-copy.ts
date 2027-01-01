import type { Niche } from "./types";

// Hand-written text for /en/c/{niche}/{city}/. General, checkable statements
// only: no prices, no licence claims, no claim that anyone visited.
export const NICHE_NOUN: Partial<Record<Niche, { title: string; plural: string; start: string }>> = {
  spa: { title: "Spas and massage shops", plural: "spas and massage shops", start: "start" },
  "muay-thai": { title: "Muay Thai gyms", plural: "Muay Thai gyms", start: "sign up" },
  cooking: { title: "Cooking classes", plural: "cooking schools", start: "book" },
  "yoga-pilates": { title: "Yoga and Pilates studios", plural: "yoga and Pilates studios", start: "book" },
};

type Copy = { intro: string; faqs: Array<{ q: string; a: string }> };

const INTRO: Record<string, string> = {
  "bangkok/spa": "Bangkok traffic decides more than the menu does, so start with the station you can reach easily and pick from the shops around it. Street-side massage shops usually take walk-ins. Hotel spas and small private-room spas are better booked ahead.",
  "bangkok/muay-thai": "Bangkok gyms range from fighter camps to air-conditioned studios in malls, and the names rarely tell you which is which. Check the timetable first: many gyms run a morning and an afternoon session and close in between. Then message to ask whether the class mixes beginners with fighters.",
  "bangkok/cooking": "Some Bangkok cooking schools are single classrooms near a BTS station and others are home kitchens further out, so the location tells you a lot about the day you will have. Ask whether a market visit is included, how many people share a stove, and which dishes are on the menu that day.",
  "bangkok/yoga-pilates": "Most of these are drop-in studios in central Bangkok, not residential retreats. Class language and mat hire vary by studio. Reformer Pilates classes have few places, so reserve those; mat classes are easier to join late.",
  "phuket/spa": "Phuket's beaches are spread out, so look in the area where you are staying first. In our list the biggest groups are around Patong, Karon and Kata, and Phuket Town. If a shop offers pick-up, ask whether it is free before you accept.",
  "phuket/cooking": "Phuket cooking schools are scattered between the beach areas, Chalong and Phuket Town. Ask whether hotel pick-up covers your beach, and how long the whole trip takes including the drive.",
  "chiang-mai/spa": "The Old City is small enough to cross on foot, which makes Chiang Mai an easy place to compare massage shops in person. The Night Bazaar area stays busy in the evening, and Nimman is handier if you are staying west of the moat.",
  "chiang-mai/muay-thai": "Chiang Mai is a common base for people who train for weeks, so ask about weekly and monthly terms as well as single sessions. Several gyms sit outside the Old City. Check the map pin against where you plan to stay, since you may make the trip twice a day.",
  "chiang-mai/cooking": "Chiang Mai classes come in two kinds: kitchens in town and farms outside it. A farm class adds a garden visit and a drive, and the pick-up point matters. Ask which northern dishes are taught if that is why you are going.",
  "chiang-mai/yoga-pilates": "Chiang Mai has both drop-in studios and teacher-training schools, and some do both. If you only want a class, check that the studio is running public sessions that week, because trainings can take over the schedule.",
  "pattaya/spa": "Massage shops here run from Pattaya's beach roads to quieter Jomtien. We hold fewer confirmed details for Pattaya than for Bangkok or Chiang Mai, so call before you travel across town.",
  "pattaya/cooking": "We list only a small number of cooking schools for Pattaya, and some are outside the centre. Confirm the exact address and whether pick-up is offered before you pay a deposit.",
};

const FAQS: Partial<Record<Niche, Copy["faqs"]>> = {
  spa: [
    { q: "How do I check that a massage shop is licensed?", a: "Ask to see the health establishment licence. Spas and health massage shops in Thailand need one under the Health Establishment Act B.E. 2559, and the Department of Health Service Support runs a lookup for approved establishments. Our verification page links to it. We have not checked licences for the shops listed here." },
  ],
  "muay-thai": [
    { q: "Can a beginner join?", a: "Many gyms take beginners, but our data does not confirm it for each one. Send a message with your experience level and ask which session suits you, and whether gloves and wraps can be borrowed." },
  ],
  cooking: [
    { q: "What should I ask before booking?", a: "Ask about the total price, group size, the dishes, hotel pick-up, allergies and the cancellation terms. Get the answer in writing if you are paying a deposit." },
  ],
  "yoga-pilates": [
    { q: "Are classes taught in English?", a: "We have not confirmed the teaching language for every studio. Check the studio's timetable or message it, since the language can change by teacher." },
  ],
};

export function cityNicheCopy(citySlug: string, niche: Niche): Copy {
  const intro = INTRO[`${citySlug}/${niche}`];
  // Fails the build: a new combination needs its own introduction first.
  if (!intro) throw new Error(`lib/city-niche-copy.ts: write an introduction for ${citySlug}/${niche}`);
  return { intro, faqs: FAQS[niche] ?? [] };
}
