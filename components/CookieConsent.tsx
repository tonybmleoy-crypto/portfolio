"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { CONSENT_DAYS, getAnalyticsConsent, OPEN_COOKIE_SETTINGS, setAnalyticsConsent, subscribeAnalyticsConsent } from "@/lib/analytics-consent";
import { pageContext } from "@/lib/analytics-rules";

const subscribeHydration = () => () => {};

export function CookieSettingsButton({ english = false, floating = false }: { english?: boolean; floating?: boolean }) {
  const label = english ? "Cookie settings" : "Настройки cookies";
  const className = floating
    ? "ph-no-capture fixed bottom-28 left-4 z-50 min-h-11 rounded-full border border-border bg-surface px-4 text-sm text-foreground shadow-card lg:bottom-6 lg:left-6"
    : "min-h-11 rounded-full px-3 text-sm text-muted underline decoration-current/40 underline-offset-4 hover:text-foreground";
  return <button type="button" aria-label={label} title={label} onClick={() => window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS))} className={className}>{floating ? "Cookies" : label}</button>;
}

export function CookieConsent() {
  const pathname = usePathname();
  const consent = useSyncExternalStore(subscribeAnalyticsConsent, getAnalyticsConsent, () => null);
  const ready = useSyncExternalStore(subscribeHydration, () => true, () => false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const region = useRef<HTMLElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const english = /^\/en(?:\/|$)/.test(pathname);
  const isPublic = pageContext(pathname).publicPage || /^\/(en\/)?privacy\/?$/.test(pathname);
  const visible = ready && isPublic && (consent === null || settingsOpen);
  useEffect(() => {
    const open = () => {
      opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setSettingsOpen(true);
      window.setTimeout(() => region.current?.focus(), 0);
    };
    window.addEventListener(OPEN_COOKIE_SETTINGS, open);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS, open);
  }, []);
  function choose(choice: "accepted" | "denied") {
    setAnalyticsConsent(choice);
    setSettingsOpen(false);
    opener.current?.focus();
  }
  if (!isPublic) return null;
  const button = "min-h-11 flex-1 rounded-full border border-border bg-[color:var(--fill-quiet)] px-4 py-3 text-sm font-medium text-foreground transition-colors hover:bg-[color:var(--fill-quiet-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";
  return <>
    {pageContext(pathname).case_slug && !visible && <CookieSettingsButton english={english} floating />}
    <div className="ph-no-capture relative z-10 mx-auto flex w-full max-w-[1120px] flex-wrap items-center justify-center gap-x-2 px-4 pb-28 pt-2 lg:justify-end lg:pb-8">
      <CookieSettingsButton english={english} />
      <Link href={english ? "/en/privacy" : "/privacy"} className="flex min-h-11 items-center rounded-full px-3 text-sm text-muted underline decoration-current/40 underline-offset-4 hover:text-foreground">{english ? "Privacy & cookies" : "Данные и cookies"}</Link>
    </div>
    {visible && <section ref={region} role="region" tabIndex={-1} aria-labelledby="cookies-title" aria-describedby="cookies-description" className="ph-no-capture fixed inset-x-3 bottom-3 z-[90] mx-auto max-h-[calc(100dvh-24px)] max-w-[520px] overflow-y-auto rounded-[24px] border border-border bg-surface p-5 text-foreground shadow-[0_12px_48px_rgba(0,0,0,0.2)] sm:inset-x-auto sm:bottom-6 sm:left-6 sm:mx-0 sm:w-[520px] sm:p-6">
      <div className="flex items-center justify-between gap-4">
        <h2 id="cookies-title" className="text-xl font-medium tracking-[-0.02em]">{english ? "Analytics & cookies" : "Аналитика и cookies"}</h2>
        {settingsOpen && consent !== null && <button type="button" onClick={() => { setSettingsOpen(false); opener.current?.focus(); }} aria-label={english ? "Close settings" : "Закрыть настройки"} className="flex size-11 shrink-0 items-center justify-center rounded-full border border-border text-xl">×</button>}
      </div>
      <p id="cookies-description" className="mt-3 text-base leading-relaxed text-muted">{english ? "With your permission, PostHog uses cookies and browser storage to measure visits, case reading and contact clicks, and recognise returning browsers. Analytics stays off until you allow it. Declining keeps the site fully usable." : "С твоего разрешения PostHog использует cookies и хранилище браузера: считает визиты, изучение кейсов и нажатия на контакты, узнаёт вернувшийся браузер. До согласия аналитика выключена. При отказе сайт работает полностью."}</p>
      {settingsOpen && consent !== null && <p className="mt-3 text-sm font-medium">{english ? `Analytics is currently ${consent === "accepted" ? "on" : "off"}.` : `Сейчас аналитика ${consent === "accepted" ? "включена" : "выключена"}.`}</p>}
      <p className="mt-3 text-sm leading-relaxed text-muted">{english ? `Your choice lasts ${CONSENT_DAYS} days. You can change it in Cookie settings at the bottom of any page.` : `Запомним выбор на ${CONSENT_DAYS} дней. Его можно изменить в настройках cookies внизу любой страницы.`} <Link href={english ? "/en/privacy" : "/privacy"} onClick={() => setSettingsOpen(false)} className="text-foreground underline underline-offset-4">{english ? "About the data" : "О данных"}</Link></p>
      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" onClick={() => choose("denied")} className={button}>{english ? "Decline analytics" : "Без аналитики"}</button>
        <button type="button" onClick={() => choose("accepted")} className={button}>{english ? "Allow analytics" : "Разрешить аналитику"}</button>
      </div>
    </section>}
  </>;
}
