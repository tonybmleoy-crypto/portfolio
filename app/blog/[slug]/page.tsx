import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary, getSocialLinks } from "@/lib/content";
import { posts } from "@/lib/content/ru/posts";
import { blogHref } from "@/lib/paths";
import { caseContents } from "@/lib/caseContents";
import { CookieLinks } from "@/components/CookieConsent";
import { ContactDialog } from "@/components/home/ContactDialog";
import { KoiBackground } from "@/components/home/KoiBackground";
import { CaseBody } from "@/components/case/CaseBody";
import { CaseCard } from "@/components/case/CaseCard";
import { CaseContents } from "@/components/case/CaseContents";
import { CaseNavBar } from "@/components/case/CaseNavBar";

export function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = posts.find((p) => p.slug === slug);
  if (!post) return {};
  return {
    title: `${post.title} — Антон Лопатин`,
    description: post.excerpt,
    openGraph: { images: [post.coverImage] },
  };
}

/**
 * A blog article on the case page's grid: the article card and contents stick
 * on the left, the text reads in the 680px column on the right. The blocks
 * are the case page's own, so an article looks like the rest of the site.
 */
export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = posts.find((p) => p.slug === slug);
  if (!post) notFound();

  const home = getDictionary("ru").home;
  const socialLinks = getSocialLinks();
  const contents = caseContents(post);
  const tags = [post.dateLabel, post.readingTime].filter(Boolean) as string[];

  return (
    <>
      <KoiBackground />
      <div className="relative z-10 mx-auto w-full max-w-[1120px] flex-1 px-4 pb-28 lg:px-6 lg:pb-32 xl:px-0">
        <div className="flex flex-col gap-4 pt-4 lg:flex-row lg:items-start lg:gap-10 lg:pt-6">
          <aside className="flex flex-col gap-4 lg:sticky lg:top-6 lg:max-h-[calc(100dvh-48px)] lg:w-[400px] lg:shrink-0">
            <CaseCard caseStudy={post} locale="ru" backLabel="К блогу" backHref={blogHref()} tags={tags} />
            <div className="hidden min-h-0 lg:flex">
              <CaseContents items={contents} label={home.caseNav.contents} variant="side" />
            </div>
          </aside>

          <main className="min-w-0 flex-1 lg:max-w-[680px]">
            {contents.length > 0 && (
              <div className="sticky top-3 z-20 mb-4 lg:hidden">
                <CaseContents items={contents} label={home.caseNav.contents} variant="bar" />
              </div>
            )}
            <CaseBody caseStudy={post} content={home} />
            <CookieLinks className="mt-6 justify-center" />
          </main>
        </div>

        <ContactDialog socialLinks={socialLinks} labels={home.contactDialog} />
      </div>
      <CaseNavBar homeHref={blogHref()} labels={{ home: "К блогу", top: home.caseNav.top, cta: home.ctaLabel }} />
    </>
  );
}
