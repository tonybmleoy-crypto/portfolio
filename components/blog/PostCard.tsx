import Image from "next/image";
import Link from "next/link";
import type { Post } from "@/lib/types";
import { postHref } from "@/lib/paths";

/**
 * One article in the blog list: cover, date, title and excerpt. A placeholder
 * until the real card design arrives; it borrows the case card's frame so the
 * tab doesn't look foreign next to the cases.
 */
export function PostCard({ post }: { post: Post }) {
  const meta = [post.dateLabel, post.readingTime].filter(Boolean).join(" · ");
  return (
    <article className="group relative rounded-[28px] bg-surface p-2 shadow-card transition-transform duration-300 motion-reduce:transition-none has-[a:active]:scale-[0.99] lg:rounded-[36px] lg:p-3 [@media(hover:hover)]:hover:-translate-y-1">
      <div className="relative aspect-[3/2] overflow-hidden rounded-[20px] bg-[color:var(--fill-quiet-hover)] lg:rounded-[24px]">
        <Image src={post.coverImage} alt="" fill sizes="(max-width: 1024px) 100vw, 656px" quality={90} className="object-cover" />
      </div>
      <div className="flex flex-col gap-2 px-3 pb-3 pt-4 lg:px-4 lg:pb-2 lg:pt-5">
        <p className="text-sm text-muted">{meta}</p>
        <h2 className="text-2xl font-medium leading-7 tracking-[-0.021em]">
          <Link href={postHref(post.slug)} className="after:absolute after:inset-0 after:rounded-[inherit] focus-visible:outline-none">
            {post.title}
          </Link>
        </h2>
        <p className="max-w-[520px] leading-6 tracking-[-0.016em]">{post.excerpt}</p>
      </div>
    </article>
  );
}
