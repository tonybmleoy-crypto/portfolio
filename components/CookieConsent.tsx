"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { CONSENT_DAYS, getAnalyticsConsent, OPEN_COOKIE_SETTINGS, setAnalyticsConsent, subscribeAnalyticsConsent } from "@/lib/analytics-consent";
import { pageContext } from "@/lib/analytics-rules";

const subscribeHydration = () => () => {};

const isEnglish = (pathname: string | null) => /^\/en(?:\/|$)/.test(pathname ?? "");

const quietLink =
  "inline-flex min-h-11 items-center rounded-full px-3 text-sm text-muted underline decoration-current/40 underline-offset-4 transition-colors hover:text-foreground";

/** Reopens the consent banner as settings. */
export function CookieSettingsButton({ english = false }: { english?: boolean }) {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS))} className={`ph-no-capture ${quietLink}`}>
      {english ? "Cookie settings" : "Настройки cookies"}
    </button>
  );
}

/**
 * "Cookie settings" and the privacy page, as quiet links. The home footer and
 * the end of a case page carry them, so the choice can be changed anywhere.
 */
export function CookieLinks({ className = "" }: { className?: string }) {
  const english = isEnglish(usePathname());
  return (
    <div className={`ph-no-capture flex flex-wrap items-center gap-x-1 ${className}`}>
      <CookieSettingsButton english={english} />
      <Link href={english ? "/en/privacy" : "/privacy"} className={quietLink}>
        {english ? "Privacy & cookies" : "Данные и cookies"}
      </Link>
    </div>
  );
}

/**
 * The analytics consent banner. It asks once on public pages and reopens as
 * settings from CookieSettingsButton.
 *
 * - Phones: a bottom sheet, like the contact dialog.
 * - Tablets: a card centred over the bottom edge.
 * - Desktop (lg+): a bar as wide as the page container, text on the left and
 *   the two choices on the right, so it never covers the profile card alone.
 *
 * Both choices look the same: declining must be as easy as allowing.
 */
export function CookieConsent() {
  const pathname = usePathname();
  const consent = useSyncExternalStore(subscribeAnalyticsConsent, getAnalyticsConsent, () => null);
  const ready = useSyncExternalStore(subscribeHydration, () => true, () => false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const region = useRef<HTMLElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const english = isEnglish(pathname);
  const isPublic = pageContext(pathname).publicPage || /^\/(en\/)?privacy\/?$/.test(pathname);
  const visible = ready && isPublic && (consent === null || settingsOpen);
  const closable = settingsOpen && consent !== null;

  useEffect(() => {
    const open = () => {
      opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setSettingsOpen(true);
      window.setTimeout(() => region.current?.focus(), 0);
    };
    window.addEventListener(OPEN_COOKIE_SETTINGS, open);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS, open);
  }, []);

  function close() {
    setSettingsOpen(false);
    opener.current?.focus();
  }

  function choose(choice: "accepted" | "denied") {
    setAnalyticsConsent(choice);
    close();
  }

  if (!visible) return null;

  const privacyHref = english ? "/en/privacy" : "/privacy";
  const button =
    "min-h-12 flex-1 whitespace-nowrap rounded-full border border-border bg-[color:var(--fill-quiet)] px-5 text-sm font-medium text-foreground transition-[background-color,transform] duration-150 hover:bg-[color:var(--fill-quiet-hover)] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground lg:flex-none";

  return (
    <section
      ref={region}
      role="region"
      tabIndex={-1}
      aria-labelledby="cookies-title"
      aria-describedby="cookies-description"
      onKeyDown={(e) => {
        if (e.key === "Escape" && closable) close();
      }}
      className="ph-no-capture fixed inset-x-0 bottom-0 z-[90] max-h-[calc(100dvh-24px)] overflow-y-auto rounded-t-[28px] border border-b-0 border-border bg-surface p-5 pb-[max(20px,env(safe-area-inset-bottom))] text-foreground shadow-[0_-8px_40px_rgba(0,0,0,0.18)] outline-none sm:inset-x-6 sm:bottom-6 sm:mx-auto sm:max-w-[560px] sm:rounded-[28px] sm:border-b sm:p-6 sm:shadow-[0_12px_48px_rgba(0,0,0,0.2)] lg:max-w-[1120px] lg:px-8 lg:py-6 xl:inset-x-0"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:gap-10">
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-4">
            <h2 id="cookies-title" className="text-xl font-medium leading-7 tracking-[-0.02em]">
              {english ? "Analytics & cookies" : "Аналитика и cookies"}
            </h2>
            {closable && (
              <button
                type="button"
                onClick={close}
                aria-label={english ? "Close settings" : "Закрыть настройки"}
                className="-mr-1 -mt-1 flex size-10 shrink-0 items-center justify-center rounded-full bg-[color:var(--fill-quiet)] transition-[background-color,transform] duration-150 hover:bg-[color:var(--fill-quiet-hover)] active:scale-95 lg:hidden"
              >
                <svg aria-hidden width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            )}
          </div>
          <p id="cookies-description" className="mt-2 text-[15px] leading-6 text-muted">
            {english
              ? "Analytics turns on only if you allow it. PostHog then counts visits, case reading and contact clicks, and uses cookies to recognise a returning browser. Without it the site works the same."
              : "Аналитика включится, только если ты разрешишь. Тогда PostHog считает визиты, чтение кейсов и нажатия на контакты и через cookies узнаёт вернувшийся браузер. Без аналитики сайт работает так же."}
          </p>
          <p className="mt-2 text-sm leading-5 text-muted">
            {closable && (
              <span className="font-medium text-foreground">
                {english
                  ? `Analytics is ${consent === "accepted" ? "on" : "off"}. `
                  : `Сейчас аналитика ${consent === "accepted" ? "включена" : "выключена"}. `}
              </span>
            )}
            {english
              ? `We keep your choice for ${CONSENT_DAYS} days; change it in Cookie settings at the bottom of the page. `
              : `Выбор хранится ${CONSENT_DAYS} дней, изменить его можно в «Настройках cookies» внизу страницы. `}
            <Link href={privacyHref} onClick={() => setSettingsOpen(false)} className="text-foreground underline underline-offset-4">
              {english ? "About the data" : "О данных"}
            </Link>
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button type="button" onClick={() => choose("denied")} className={button}>
            {english ? "Decline analytics" : "Без аналитики"}
          </button>
          <button type="button" onClick={() => choose("accepted")} className={button}>
            {english ? "Allow analytics" : "Разрешить аналитику"}
          </button>
          {closable && (
            <button
              type="button"
              onClick={close}
              aria-label={english ? "Close settings" : "Закрыть настройки"}
              className="hidden size-12 shrink-0 items-center justify-center rounded-full bg-[color:var(--fill-quiet)] transition-[background-color,transform] duration-150 hover:bg-[color:var(--fill-quiet-hover)] active:scale-95 lg:flex"
            >
              <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
