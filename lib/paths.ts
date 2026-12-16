import { Locale } from "@/lib/types";

export function homeHref(locale: Locale): string {
  return locale === "ru" ? "/" : "/en";
}

export function playgroundHref(locale: Locale): string {
  return locale === "ru" ? "/playground" : "/en/playground";
}

export function aboutHref(locale: Locale): string {
  return locale === "ru" ? "/about" : "/en/about";
}

/** The blog exists in Russian only for now. */
export function blogHref(): string {
  return "/blog";
}

export function postHref(slug: string): string {
  return `/blog/${slug}`;
}

export function workHref(locale: Locale, slug: string): string {
  return locale === "ru" ? `/work/${slug}` : `/en/work/${slug}`;
}

export function alternateHref(locale: Locale, pathname: string): string {
  if (locale === "en") {
    return pathname === "/en" ? "/" : pathname.replace(/^\/en/, "") || "/";
  }
  // The blog has no English version yet: switching language there opens the English home.
  if (pathname === "/blog" || pathname.startsWith("/blog/")) return "/en";
  return pathname === "/" ? "/en" : `/en${pathname}`;
}
