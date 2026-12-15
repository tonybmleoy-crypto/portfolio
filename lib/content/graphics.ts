import type { Locale } from "@/lib/types";

/**
 * Link to the separate graphic design portfolio, shown under the profile card.
 */
export const graphicsSite = {
  href: "https://anton-graphic-portfolio.vercel.app/",
  title: { ru: "Графика", en: "Graphic design" } satisfies Record<Locale, string>,
  description: {
    ru: "Плакаты, обложки и\u00A0айдентика",
    en: "Posters, covers and\u00A0identity",
  } satisfies Record<Locale, string>,
};
