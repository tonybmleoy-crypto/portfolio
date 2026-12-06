"use client";

import { useEffect, useRef } from "react";
import { OPEN_COOKIE_SETTINGS } from "@/lib/analytics-consent";
import { typographTree } from "@/lib/typography";

export const OPEN_PRIVACY = "portfolio:privacy";

/** Opens the privacy dialog from anywhere: banner, footer, end of a case. */
export function openPrivacy() {
  window.dispatchEvent(new Event(OPEN_PRIVACY));
}

/**
 * Only what the visitor needs to decide: who collects what, why, where it is
 * kept and for how long, and how to say no.
 */
const copy = {
  ru: typographTree({
    title: "Данные и cookies", updated: "Обновлено 29 ноября 2026 года",
    intro: "Это портфолио Антона Лопатина. Аналитика показывает, какие кейсы читают и удобно ли со мной связаться. Она работает только с твоего согласия.",
    sections: [
      ["Что собирается", "Просмотры страниц, прокрутка и время на кейсах, нажатия на контакты, резюме и соцсети. К ним добавляются случайный идентификатор браузера, тип устройства, браузер, источник перехода и UTM-метки. IP-адрес анонимизируется. Записей экрана, рекламных пикселей и данных, по которым тебя можно узнать по имени, нет."],
      ["Где и сколько хранится", "Твой выбор хранится в браузере 180 дней. После согласия PostHog (облако в ЕС) сохраняет случайный идентификатор в cookie и localStorage на тот же срок, а события хранит 12 месяцев. Хостинг Vercel обрабатывает обычные технические запросы к сайту."],
      ["Как отказаться", "Нажми «Настройки cookies» выше или внизу любой страницы и выбери «Отказаться». Сбор остановится, идентификатор удалится из браузера. Уже собранные события удалю по запросу."],
    ],
    contact: "Вопросы о данных",
  }, "ru"),
  en: typographTree({
    title: "Privacy & cookies", updated: "Updated 29 November 2026",
    intro: "This is Anton Lopatin’s portfolio. Analytics shows me which cases people read and how easy it is to reach me. It runs only with your consent.",
    sections: [
      ["What is collected", "Page views, scrolling and time on cases, and clicks on contacts, the resume and social links. Each event carries a random browser ID, device type, browser, referral source and UTM tags. IP addresses are anonymised. No screen recordings, ad pixels or anything that names you."],
      ["Where it is kept and for how long", "Your choice stays in your browser for 180 days. After you allow analytics, PostHog (EU cloud) keeps a random ID in a cookie and localStorage for the same period and stores events for 12 months. Vercel hosting handles the usual technical requests to the site."],
      ["How to decline", "Open Cookie settings above or at the bottom of any page and select Decline. Collection stops and the ID is removed from your browser. I'll delete events already collected on request."],
    ],
    contact: "Questions about data",
  }, "en"),
};

/**
 * "Данные и cookies" as a large dialog instead of a page: the same frame as
 * the contact dialog (blurred backdrop, a bottom sheet on phones), wider and
 * scrollable for the text. Esc and a click on the backdrop close it.
 */
export function PrivacyDialog({ english, email }: { english: boolean; email: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const text = english ? copy.en : copy.ru;

  useEffect(() => {
    const open = () => {
      const dialog = ref.current;
      if (!dialog || dialog.open) return;
      dialog.showModal();
      dialog.focus();
      dialog.scrollTop = 0;
    };
    window.addEventListener(OPEN_PRIVACY, open);
    return () => window.removeEventListener(OPEN_PRIVACY, open);
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="privacy-title"
      tabIndex={-1}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
      className="contact-dialog ph-no-capture m-auto max-h-[min(860px,calc(100dvh-48px))] w-[min(720px,calc(100vw-32px))] overflow-y-auto overscroll-contain rounded-[32px] bg-surface p-0 text-foreground shadow-card max-sm:mb-0 max-sm:max-h-[calc(100dvh-24px)] max-sm:w-full max-sm:max-w-none max-sm:rounded-b-none"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between gap-4 bg-surface px-6 pb-3 pt-5 lg:px-8 lg:pt-7">
        <h2 id="privacy-title" className="text-2xl font-medium tracking-[-0.021em]">
          {text.title}
        </h2>
        <button
          type="button"
          onClick={() => ref.current?.close()}
          aria-label={english ? "Close" : "Закрыть"}
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[color:var(--fill-quiet)] transition-[background-color,transform] duration-150 hover:bg-[color:var(--fill-quiet-hover)] active:scale-95"
        >
          <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>

      <div className="px-6 pb-8 lg:px-8">
        <p className="text-sm text-muted">{text.updated}</p>
        <p className="mt-4 leading-6 tracking-[-0.016em]">{text.intro}</p>
        <button
          type="button"
          onClick={() => {
            ref.current?.close();
            window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS));
          }}
          className="mt-4 inline-flex h-11 items-center rounded-full border border-[color:var(--border)] px-5 text-sm font-medium transition-[background-color,transform] duration-150 hover:bg-[color:var(--nav-link-hover-bg)] active:scale-[0.96]"
        >
          {english ? "Cookie settings" : "Настройки cookies"}
        </button>

        {text.sections.map(([heading, body]) => (
          <section key={heading} className="mt-6 border-t border-[color:var(--border)] pt-5">
            <h3 className="text-lg font-medium leading-7 tracking-[-0.02em]">{heading}</h3>
            <p className="mt-1.5 leading-6 tracking-[-0.016em] text-muted">{body}</p>
          </section>
        ))}

        <div className="mt-6 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-[color:var(--border)] pt-5">
          <span className="text-sm text-muted">{text.contact}</span>
          <a href={`mailto:${email}`} className="nav-link break-all">
            {email}
          </a>
        </div>
      </div>
    </dialog>
  );
}
