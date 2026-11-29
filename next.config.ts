import type { NextConfig } from "next";

/**
 * Short links to hand out instead of long UTM URLs: lopatinanton.vercel.app/in
 * reads better in a resume or a profile than a query string. Each one lands on
 * the home page with its campaign tags, so PostHog attributes the visit.
 * The list of placements lives in docs/analytics.md.
 */
const SHORT_LINKS: { path: string; to: string; source: string; medium: string; content: string }[] = [
  { path: "/cv", to: "/", source: "resume", medium: "document", content: "cv_ru" },
  { path: "/cv-en", to: "/en", source: "resume", medium: "document", content: "cv_en" },
  { path: "/tg", to: "/", source: "telegram", medium: "social", content: "profile" },
  { path: "/dm", to: "/", source: "telegram", medium: "social", content: "dm" },
  { path: "/in", to: "/", source: "linkedin", medium: "social", content: "profile" },
  { path: "/in-en", to: "/en", source: "linkedin", medium: "social", content: "profile_en" },
  { path: "/post", to: "/", source: "linkedin", medium: "social", content: "post" },
  { path: "/be", to: "/", source: "behance", medium: "referral", content: "profile" },
  { path: "/be-en", to: "/en", source: "behance", medium: "referral", content: "profile_en" },
  { path: "/hh", to: "/", source: "hh", medium: "job_board", content: "application" },
];

const nextConfig: NextConfig = {
  images: {
    qualities: [75, 90, 100],
  },
  async redirects() {
    // Temporary (307), not permanent: browsers would cache a 308 for good, and
    // a tag could then never be changed for someone who has opened the link.
    return SHORT_LINKS.map(({ path, to, source, medium, content }) => ({
      source: path,
      destination: `${to}?utm_source=${source}&utm_medium=${medium}&utm_campaign=portfolio&utm_content=${content}`,
      permanent: false,
    }));
  },
};

export default nextConfig;
