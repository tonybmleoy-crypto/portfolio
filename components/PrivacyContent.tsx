import Link from "next/link";
import { CookieSettingsButton } from "@/components/CookieConsent";
import { getSocialLinks } from "@/lib/content";

const copy = {
  ru: {
    back: "На главную", title: "Данные и cookies", updated: "Обновлено 29 ноября 2026 года",
    intro: "Это портфолио Антона Лопатина. Аналитика помогает понять, какие работы интересны посетителям и удобно ли связаться со мной. Она включается только после нажатия «Разрешить аналитику».",
    sections: [
      ["Что собирается после согласия", "Просмотры страниц, показ и ручной выбор карточек, глубина прокрутки кейсов и время в активной вкладке, открытие контактов, нажатия на Telegram, email, резюме и социальные ссылки. Также передаются случайные идентификаторы браузера и сессии, время события, тип устройства, браузер, ОС, источник перехода и метки кампаний UTM. IP-адрес обрабатывается при сетевом соединении; в проекте включена настройка его анонимизации."],
      ["Что не включено", "Записи экрана, автоматический сбор всех кликов, рекламные пиксели и определение личности по имени или email не используются. Содержание писем и сообщений в Telegram сайту недоступно. Нажатие на контакт не означает, что сообщение отправлено. Из передаваемых URL убираются фрагменты и параметры, кроме меток UTM; из URL источника перехода убираются все параметры."],
      ["Что хранится в браузере и как долго", "Выбор хранится в localStorage под ключом portfolio_analytics_consent до 180 дней с момента решения. После разрешения PostHog сохраняет случайный идентификатор и данные сессии в cookie ph_…_posthog и localStorage. Срок cookie — до 180 дней; по истечении согласия при следующем открытии или проверке страницы аналитика останавливается и её хранилище очищается. Выбор темы и исключение собственных тестовых визитов хранятся отдельно; они не используются для рекламного отслеживания."],
      ["Где хранятся события", "Аналитические события отправляются в облачный проект PostHog в регионе ЕС. Для проекта действует стандартный период хранения событий 12 месяцев, удаление выполняется по графику сервиса. Хостинг Vercel отдельно обрабатывает технические запросы для работы сайта; этот переключатель управляет аналитикой PostHog."],
      ["Как отказаться или изменить решение", "Открой «Настройки cookies» внизу страницы и выбери «Без аналитики». Дальнейший сбор прекратится, сохранённые идентификаторы этого проекта будут удалены из браузера, страница перезагрузится для остановки аналитики. Действия до согласия не записываются задним числом. Уже отправленные события не удаляются автоматически при отказе; для запроса об удалении данных можно связаться со мной. При повторном разрешении будет создан новый идентификатор."],
      ["Ограничения статистики", "Отчёты описывают только посетителей, разрешивших аналитику. Другой браузер, устройство или очистка хранилища могут выглядеть как новый посетитель. По одному идентификатору нельзя достоверно определить человека. При заблокированном хранилище выбор может действовать только до перезагрузки страницы."],
    ],
    contact: "По вопросам данных: ",
  },
  en: {
    back: "Back to portfolio", title: "Privacy & cookies", updated: "Updated 29 November 2026",
    intro: "This is Anton Lopatin’s portfolio. Analytics helps me understand which work interests visitors and how easily they can get in touch. It starts only after you select Allow analytics.",
    sections: [
      ["What is collected after permission", "Page views, case-card impressions and selections, case scroll depth and time in the active tab, opening contacts and clicking Telegram, email, resume and social links. Events also include random browser and session identifiers, timestamps, device type, browser, OS, referral source and UTM campaign tags. Your IP address is processed for the network connection; IP anonymisation is enabled in this project."],
      ["What is not enabled", "Screen recordings, automatic capture of every click, advertising pixels and identification by name or email are not used. The site cannot read your email or Telegram messages. Clicking a contact does not confirm a message was sent. URL fragments and query parameters other than UTM tags are removed from analytics URLs; all query parameters are removed from referrer URLs."],
      ["Browser storage and duration", "Your choice is stored in localStorage as portfolio_analytics_consent for up to 180 days from your decision. After permission, PostHog stores a random identifier and session information in a ph_…_posthog cookie and localStorage. The cookie lasts up to 180 days. When consent expires, the next page load or periodic check stops analytics and clears its storage. Theme preferences and the owner’s test-traffic exclusions are stored separately and are not used for advertising tracking."],
      ["Where events are stored", "Analytics events go to a PostHog Cloud project in the EU region. The project uses the standard 12-month event retention period, with deletion on the service’s cleanup schedule. Vercel hosting separately processes technical requests to serve the website; this choice controls PostHog analytics."],
      ["Declining or changing your choice", "Open Cookie settings at the bottom of the page and select Decline analytics. Further collection stops, this project’s stored browser identifiers are removed, and the page reloads to shut down analytics. Actions before permission are not recorded retrospectively. Withdrawing consent does not automatically delete events already sent; contact me to request deletion. Allowing analytics again creates a new identifier."],
      ["Limits of the statistics", "Reports describe only visitors who allow analytics. Another browser, device or cleared storage can appear as a new visitor. A browser identifier does not reliably identify a person. If browser storage is blocked, your choice may last only until the page reloads."],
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
