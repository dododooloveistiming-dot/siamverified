import Link from "next/link";
import { SITE } from "@/lib/i18n";

const SECTIONS: Array<[string, string[]]> = [
  ["What this site is", [
    "Verified Thai is a free directory of activity and wellness businesses in Thailand. We do not run the businesses listed, sell their services, or take bookings or payments for them.",
  ]],
  ["What \"verified\" means here", [
    "Each place page lists which public details we found, which we did not, and when we collected them. It does not mean that we visited the venue, checked its licence, or recommend it, unless the page says so for that venue.",
    "The score is calculated from public information. Businesses cannot pay to change it.",
  ]],
  ["Check before you go", [
    "Opening hours, prices, addresses and ownership change. Confirm anything that matters to you with the venue before you travel or pay. Nothing on this site is medical, legal or safety advice.",
  ]],
  ["Links and third-party content", [
    "Ratings, photos and posts belong to their owners and are shown with a link to the source where we have one. We do not control external sites.",
  ]],
  ["Advertising", [
    "This site is paid for by display advertising. Ads are labelled, and advertisers have no influence on listings.",
  ]],
  ["Corrections and removal", [
    "If you own a listed business, or a page shows something wrong or something that belongs to you, contact us with the page link and we will review it.",
  ]],
  ["Use of the site", [
    "You may read, link to and quote this site with attribution. Do not copy the directory in bulk, or use the site in a way that disrupts it for others.",
  ]],
  ["Liability", [
    "The site is provided as it is. To the extent the law allows, we are not responsible for losses that result from relying on information here or from your dealings with a listed business.",
  ]],
];

export default function TermsText() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-10 text-sm leading-relaxed text-ink-800 dark:text-ink-200">
      <h1 className="text-2xl font-black tracking-tight">Terms of Use</h1>
      <p className="mt-1 text-xs text-ink-500">Last updated: 1 January 2027</p>
      <p className="mt-6">By using {SITE.name} ({SITE.origin}) you accept these terms.</p>
      {SECTIONS.map(([title, paragraphs], i) => (
        <section key={title}>
          <h2 className="mt-8 text-lg font-bold">{i + 1}. {title}</h2>
          {paragraphs.map((p) => <p key={p} className="mt-2">{p}</p>)}
        </section>
      ))}
      <p className="mt-8">
        <Link href="/en/contact/" className="text-emerald-700 underline dark:text-emerald-400">Contact</Link>
        {" · "}
        <Link href="/en/privacy/" className="text-emerald-700 underline dark:text-emerald-400">Privacy Policy</Link>
      </p>
    </main>
  );
}
