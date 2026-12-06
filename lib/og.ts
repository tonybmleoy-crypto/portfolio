import type { Metadata } from "next";

export const SITE_URL = "https://lopatinanton.vercel.app";

/**
 * Link preview for messengers and socials. Telegram (and a few others) play
 * og:video right in the chat, so a shared link shows the work instead of a
 * still. The clip is a 10-second loop: a dark wall of screens from every case,
 * its columns drifting up and down; cover.jpg is a 1200×630 still of it for
 * clients that only read og:image. Rebuild both with scripts/og-wall.swift.
 */
export function openGraph(locale: "ru" | "en", title: string, description: string): Metadata["openGraph"] {
  return {
    type: "website",
    siteName: locale === "ru" ? "Антон Лопатин" : "Anton Lopatin",
    locale: locale === "ru" ? "ru_RU" : "en_US",
    url: locale === "ru" ? "/" : "/en",
    title,
    description,
    images: [{ url: "/og/cover.jpg", width: 1200, height: 630, alt: title }],
    // Next resolves image URLs against metadataBase but not video ones.
    videos: [{ url: `${SITE_URL}/og/works.mp4`, secureUrl: `${SITE_URL}/og/works.mp4`, type: "video/mp4", width: 1080, height: 1080 }],
  };
}
