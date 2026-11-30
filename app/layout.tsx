import type { Metadata } from "next";
import { MedeoSans } from "medeo-font/sans";
import { MotionConfig } from "framer-motion";
import { Preloader } from "@/components/Preloader";
import { CookieConsent } from "@/components/CookieConsent";
import { getSocialLinks } from "@/lib/content";
import { PostHogProvider } from "@/components/PostHogProvider";
import { themeInitScript } from "@/components/ThemeToggle";
import { SITE_URL, openGraph } from "@/lib/og";
import "./globals.css";

const title = "Антон Лопатин — продуктовый дизайнер";
const description =
  "Продуктовый дизайнер: финтех и e-commerce, исследования, рост конверсии, масштабируемые дизайн-системы.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // Russian by default; the English pages set their own.
  title,
  description,
  openGraph: openGraph("ru", title, description),
  twitter: { card: "summary_large_image", images: ["/og/cover.jpg"] },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="ru"
      data-scroll-behavior="smooth"
      className={`${MedeoSans.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        {/* English pages share this root layout, so switch <html lang> before first paint. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `if(location.pathname==="/en"||location.pathname.indexOf("/en/")===0){document.documentElement.lang="en"}`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col overflow-x-hidden bg-background text-foreground">
        <PostHogProvider />
        <MotionConfig reducedMotion="user">
          <Preloader text={{ ru: "Антон Лопатин", en: "Anton Lopatin" }} />
          {children}
          <CookieConsent email={getSocialLinks().email} />
        </MotionConfig>
      </body>
    </html>
  );
}
