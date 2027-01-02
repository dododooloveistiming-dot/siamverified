import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { loadBlogPosts, getBlogPostBySlug, getPlaceBySlug } from "@/lib/data";
import { SITE } from "@/lib/i18n";
import type { Lang } from "@/lib/types";
import { NICHE_META, nicheName } from "@/lib/types";
import SafeImg from "@/components/SafeImg";
import BlogMarkdown from "@/components/BlogMarkdown";
import { genericOgImage } from "@/lib/og";
import { metaSentences } from "@/lib/meta-text";

export const dynamic = "force-static";

export function generateStaticParams() {
  const posts = loadBlogPosts();
  // Posts exist only in Korean; public/_redirects sends other locales here.
  return posts.map((post) => ({ lang: "ko" as Lang, slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { lang: Lang; slug: string };
}): Promise<Metadata> {
  const post = getBlogPostBySlug(params.slug);
  if (!post) return {};
  // The post body is always Korean regardless of the `lang` route segment —
  // there is no translation pipeline for this corpus. Serving all 8 locale
  // URLs as full hreflang alternates was 1,368 near-duplicate pages with a
  // mismatched inLanguage signal. Only /ko/ is the real page; every other
  // locale canonicalizes to it and is noindexed so it can't rank/duplicate.
  const koUrl = `${SITE.origin}/ko/blog/${post.canonical_slug}/`;
  const url = `${SITE.origin}/${params.lang}/blog/${post.slug}/`;
  const description = metaSentences(post.body_md.split("\n\n")[0]);
  return {
    title: `${post.title} | ${SITE.name}`,
    description,
    alternates: { canonical: koUrl },
    ...(params.lang !== "ko" || !post.listed ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      title: post.title,
      description,
      url: params.lang === "ko" ? url : koUrl,
      type: "article",
      locale: "ko_KR",
      images: genericOgImage(post.title, description, "📝"),
    },
  };
}

export default function BlogPostPage({
  params,
}: {
  params: { lang: Lang; slug: string };
}) {
  const post = getBlogPostBySlug(params.slug);
  if (!post) notFound();

  // Resolve the listed places for the sidebar / picks rail
  const featured = post.place_slugs
    .map((s) => getPlaceBySlug(s))
    .filter((p): p is NonNullable<ReturnType<typeof getPlaceBySlug>> => !!p);
  const heroPhoto = featured.find((p) => p.top_photo_url)?.top_photo_url ?? null;

  const niche = post.niche as keyof typeof NICHE_META;
  const meta = NICHE_META[niche];

  // Article JSON-LD
  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    inLanguage: "ko-KR",
    datePublished: post.generated_at,
    dateModified: post.generated_at,
    author: { "@type": "Organization", name: SITE.name },
    publisher: { "@type": "Organization", name: SITE.name },
    image: heroPhoto || undefined,
    mainEntityOfPage: `${SITE.origin}/${params.lang}/blog/${post.slug}/`,
    about: featured.slice(0, 5).map((p) => ({
      "@type": "LocalBusiness",
      name: p.name,
      address: { "@type": "PostalAddress", addressLocality: p.city, addressCountry: "TH" },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLd) }}
      />

      <main className="pb-20">
        {/* HERO */}
        <section className="relative isolate overflow-hidden">
          <div className="absolute inset-0">
            <SafeImg
              src={heroPhoto}
              alt={post.title}
              niche={niche}
              size="lg"
              className="h-full w-full object-cover"
              loading="eager"
              fetchPriority="high"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/10" />
          </div>

          <div className="relative mx-auto max-w-3xl px-4 pt-10 pb-10 sm:pt-16 sm:pb-14">
            <nav className="text-xs text-white/80">
              <Link href={`/${params.lang}/`} className="hover:underline">
                {SITE.name}
              </Link>
              <span className="mx-2">/</span>
              <Link href={`/${params.lang}/blog/`} className="hover:underline">
                블로그
              </Link>
              <span className="mx-2">/</span>
              <span className="truncate">{post.title}</span>
            </nav>
            <div className="mt-24 sm:mt-32">
              <div className="text-3xl">{meta?.emoji}</div>
              <h1 className="mt-2 text-3xl font-black leading-tight tracking-tight text-white sm:text-4xl md:text-5xl">
                {post.title}
              </h1>
              <p className="mt-3 text-sm text-white/85 sm:text-base">
                {post.city_ko} · {post.niche_ko} · 한국 여행자 가이드
              </p>
            </div>
          </div>
        </section>

        {/* BODY + picks */}
        <article className="mx-auto max-w-3xl px-4">
          {post.canonical_slug !== post.slug && (
            <p className="mt-6 rounded-xl border border-ink-200 p-4 text-sm dark:border-ink-700">
              이 글은 대표 글로 합쳤습니다.{" "}
              <Link href={`/ko/blog/${post.canonical_slug}/`} className="font-bold text-emerald-700 underline dark:text-emerald-400">
                {getBlogPostBySlug(post.canonical_slug)?.title}
              </Link>
            </p>
          )}
          <BlogMarkdown source={post.body_md} lang={params.lang} />

          {/* CTA — go to listings */}
          <div className="mt-12 rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-5 dark:border-emerald-700 dark:bg-emerald-950/20">
            <div className="text-base font-black">
              더 많은 곳을 비교해 보세요
            </div>
            <p className="mt-1 text-sm text-ink-700 dark:text-ink-300">
              장소마다 확인된 정보와 확인하지 못한 정보를 함께 보여드립니다.
              예약은 매장에 직접 하세요.
            </p>
            <Link
              href={`/${params.lang}/c/${post.niche}/`}
              className="mt-4 inline-block rounded-xl bg-emerald-600 px-5 py-3 text-sm font-black text-white hover:bg-emerald-700"
            >
              전체 {post.niche_ko} 목록 →
            </Link>
          </div>

          {/* BACK */}
          <div className="mt-8 text-xs muted">
            <Link href={`/${params.lang}/blog/`} className="hover:underline">
              ← 블로그 전체 글
            </Link>
          </div>
        </article>
      </main>
    </>
  );
}
