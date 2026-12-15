import Image from "next/image";
import { ExportSquare } from "iconsax-react";
import type { Locale } from "@/lib/types";
import { graphicsSite } from "@/lib/content/graphics";

/**
 * Link to the graphic design portfolio. Same surface, radius and shadow as the
 * profile card, so it reads as part of the left column, not as an ad.
 */
export function GraphicsCard({ locale, className = "" }: { locale: Locale; className?: string }) {
  return (
    <a
      href={graphicsSite.href}
      target="_blank"
      rel="noreferrer"
      data-analytics-event="social_opened"
      data-analytics-channel="graphics"
      data-analytics-placement="graphics_card"
      className={`group flex items-center gap-4 rounded-[28px] bg-surface p-3 pr-4 shadow-card transition-transform duration-150 active:scale-[0.98] motion-reduce:transition-none lg:rounded-[32px] lg:pr-5 ${className}`}
    >
      <div className="relative h-[72px] w-24 shrink-0 overflow-hidden rounded-[18px] lg:rounded-[20px]">
        <Image
          src="/images/graphics/cover.jpg"
          alt=""
          fill
          sizes="96px"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-lg font-medium leading-6 tracking-[-0.021em]">{graphicsSite.title[locale]}</p>
        <p className="mt-0.5 text-sm leading-5 text-muted">{graphicsSite.description[locale]}</p>
      </div>
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-[color:var(--border)] text-[color:var(--nav-link)] transition-colors group-hover:bg-[color:var(--nav-link-hover-bg)] group-hover:text-[color:var(--nav-link-hover)]">
        <ExportSquare color="currentColor" size={18} variant="Linear" />
      </span>
    </a>
  );
}
