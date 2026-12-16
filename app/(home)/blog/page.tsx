import type { Metadata } from "next";
import { posts } from "@/lib/content/ru/posts";
import { PostCard } from "@/components/blog/PostCard";

export const metadata: Metadata = { title: "Блог — Антон Лопатин" };

export default function BlogPage() {
  return (
    <section className="flex scroll-mt-[76px] flex-col gap-4 lg:scroll-mt-24 lg:gap-6">
      {posts.map((post) => (
        <PostCard key={post.slug} post={post} />
      ))}
    </section>
  );
}
