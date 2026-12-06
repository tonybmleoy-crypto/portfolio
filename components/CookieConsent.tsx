"use client";

import { typograph } from "@/lib/typography";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { getAnalyticsConsent, OPEN_COOKIE_SETTINGS, setAnalyticsConsent, subscribeAnalyticsConsent } from "@/lib/analytics-consent";
import { pageContext } from "@/lib/analytics-rules";
import { openPrivacy, PrivacyDialog } from "./PrivacyDialog";

const subscribeHydration = () => () => {};

const isEnglish = (pathname: string | null) => /^\/en(?:\/|$)/.test(pathname ?? "");

/** Reopens the consent banner as settings, in the footer link style. */
export function CookieSettingsButton({ english = false }: { english?: boolean }) {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS))} className="ph-no-capture nav-link">
      {english ? "Cookie settings" : "Настройки cookies"}
    </button>
  );
}

/**
 * "Cookie settings" and the privacy dialog in the site's link style. The home
 * footer and the end of a case page carry them, so the choice can be changed
 * anywhere.
 */
export function CookieLinks({ className = "" }: { className?: string }) {
  const english = isEnglish(usePathname());
  return (
    <div className={`ph-no-capture flex flex-wrap items-center ${className}`}>
      <CookieSettingsButton english={english} />
      <button type="button" onClick={openPrivacy} className="nav-link">
        {english ? "Privacy & cookies" : "Данные и\u00a0cookies"}
      </button>
    </div>
  );
}

/**
 * The analytics consent banner: a small card in the bottom-left corner (full
 * width minus margins on phones). It asks once on public pages and reopens as
 * settings from CookieSettingsButton.
 *
 * The copy keeps only what the law asks for: the purpose, cookies, consent
 * before anything runs, how to change the choice, and a link to the details.
 * Both choices look the same: declining must be as easy as allowing.
 */
export function CookieConsent({ email }: { email: string }) {
  const pathname = usePathname();
  const consent = useSyncExternalStore(subscribeAnalyticsConsent, getAnalyticsConsent, () => null);
  const ready = useSyncExternalStore(subscribeHydration, () => true, () => false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const region = useRef<HTMLElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const english = isEnglish(pathname);
  const isPublic = pageContext(pathname).publicPage;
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

  if (!isPublic) return null;
  const dialog = <PrivacyDialog english={english} email={email} />;
  if (!visible) return dialog;

  const button =
    "min-h-11 flex-1 rounded-full border border-border bg-[color:var(--fill-quiet)] px-4 text-sm font-medium text-foreground transition-[background-color,transform] duration-150 hover:bg-[color:var(--fill-quiet-hover)] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";

  return (
    <>
      {dialog}
    <section
      ref={region}
      role="region"
      tabIndex={-1}
      aria-labelledby="cookies-title"
      aria-describedby="cookies-description"
      onKeyDown={(e) => {
        if (e.key === "Escape" && closable) close();
      }}
      className="ph-no-capture fixed inset-x-3 bottom-3 z-[90] mx-auto max-w-[360px] rounded-[24px] border border-border bg-surface p-4 text-foreground shadow-[0_12px_40px_rgba(0,0,0,0.18)] outline-none sm:inset-x-auto sm:bottom-6 sm:left-6 sm:mx-0 sm:w-[340px]"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id="cookies-title" className="font-medium leading-6 tracking-[-0.016em]">
          Cookies
        </h2>
        {closable && (
          <button
            type="button"
            onClick={close}
            aria-label={english ? "Close settings" : "Закрыть настройки"}
            className="-my-1 -mr-1 flex size-8 shrink-0 items-center justify-center rounded-full bg-[color:var(--fill-quiet)] transition-[background-color,transform] duration-150 hover:bg-[color:var(--fill-quiet-hover)] active:scale-95"
          >
            <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        )}
      </div>
      <p id="cookies-description" className="mt-1 text-sm leading-5 text-muted">
        {closable && (
          <span className="text-foreground">
            {english
              ? `Analytics is ${consent === "accepted" ? "on" : "off"}. `
              : `Сейчас аналитика ${consent === "accepted" ? "включена" : "выключена"}. `}
          </span>
        )}
        {english
          ? typograph("Analytics cookies, only with your consent. You can change it at the bottom of the page. ", "en")
          : typograph("Cookies для аналитики, только с твоего согласия. Изменить выбор можно внизу страницы. ", "ru")}
        <button type="button" onClick={openPrivacy} className="text-foreground underline underline-offset-4">
          {english ? "Details" : "Подробнее"}
        </button>
      </p>
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={() => choose("denied")} className={button}>
          {english ? "Decline" : "Отказаться"}
        </button>
        <button type="button" onClick={() => choose("accepted")} className={button}>
          {english ? "Allow" : "Разрешить"}
        </button>
      </div>
    </section>
    </>
  );
}
