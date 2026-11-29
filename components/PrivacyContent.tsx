import Link from "next/link";
import { CookieSettingsButton } from "@/components/CookieConsent";
import { getSocialLinks } from "@/lib/content";

/**
 * Only what the visitor needs to decide: who collects what, why, where it is
 * kept and for how long, and how to say no.
 */
const copy = {
  ru: {
    back: "На главную", title: "Данные и cookies", updated: "Обновлено 29 ноября 2026 года",
    intro: "Это портфолио Антона Лопатина. Аналитика показывает, какие кейсы читают и удобно ли со мной связаться. Она работает только с твоего согласия.",
    sections: [
      ["Что собирается", "Просмотры страниц, прокрутка и время на кейсах, нажатия на контакты, резюме и соцсети. К ним добавляются случайный идентификатор браузера, тип устройства, браузер, источник перехода и UTM-метки. IP-адрес анонимизируется. Записей экрана, рекламных пикселей и данных, по которым тебя можно узнать по имени, нет."],
      ["Где и сколько хранится", "Твой выбор хранится в браузере 180 дней. После согласия PostHog (облако в ЕС) сохраняет случайный идентификатор в cookie и localStorage на тот же срок, а события хранит 12 месяцев. Хостинг Vercel обрабатывает обычные технические запросы к сайту."],
      ["Как отказаться", "Нажми «Настройки cookies» внизу страницы и выбери «Отказаться». Сбор остановится, идентификатор удалится из браузера. Уже собранные события удалю по запросу."],
    ],
    contact: "Вопросы о данных: ",
  },
  en: {
    back: "Back to portfolio", title: "Privacy & cookies", updated: "Updated 29 November 2026",
    intro: "This is Anton Lopatin’s portfolio. Analytics shows me which cases people read and how easy it is to reach me. It runs only with your consent.",
    sections: [
      ["What is collected", "Page views, scrolling and time on cases, and clicks on contacts, the resume and social links. Each event carries a random browser ID, device type, browser, referral source and UTM tags. IP addresses are anonymised. No screen recordings, ad pixels or anything that names you."],
      ["Where it is kept and for how long", "Your choice stays in your browser for 180 days. After you allow analytics, PostHog (EU cloud) keeps a random ID in a cookie and localStorage for the same period and stores events for 12 months. Vercel hosting handles the usual technical requests to the site."],
      ["How to decline", "Open Cookie settings at the bottom of the page and select Decline. Collection stops and the ID is removed from your browser. I'll delete events already collected on request."],
    ],
    contact: "Questions about data: ",
  },
};

export function PrivacyContent({ english = false }: { english?: boolean }) {
  const text = english ? copy.en : copy.ru;
  const email = getSocialLinks().email;
  return <main className="relative z-10 mx-auto w-full max-w-[760px] px-5 pb-12 pt-12 sm:px-8 sm:pt-20">
    <Link href={english ? "/en" : "/"} className="inline-flex min-h-11 items-center text-base text-muted underline underline-offset-4">{text.back}</Link>
    <h1 className="mt-8 text-4xl font-medium tracking-[-0.03em] sm:text-5xl">{text.title}</h1>
    <p className="mt-4 text-sm text-muted">{text.updated}</p>
    <p className="mt-8 text-lg leading-relaxed">{text.intro}</p>
    <div className="mt-5 -ml-3"><CookieSettingsButton english={english} /></div>
    {text.sections.map(([heading, body]) => <section key={heading} className="mt-10"><h2 className="text-2xl font-medium tracking-[-0.02em]">{heading}</h2><p className="mt-3 text-base leading-relaxed text-muted">{body}</p></section>)}
    <p className="mt-10 text-base leading-relaxed">{text.contact}<a href={`mailto:${email}`} className="break-words underline underline-offset-4">{email}</a>.</p>
  </main>;
}
