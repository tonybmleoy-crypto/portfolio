# Portfolio analytics: measurement version 2

The public site sends events only from `lopatinanton.vercel.app`. Development,
preview, admin, lab and other non-public routes are excluded at collection.
The existing PostHog anonymous identity is preserved; no user fingerprinting is added.

## Excluding owner visits and tests

Open `https://lopatinanton.vercel.app/?analytics_internal=1` once in each browser
used for editing or reviewing the site. The marker persists in that browser's
local storage. `?analytics_internal=0` removes the marker. This does not mark
past visits or other browsers, and storage restrictions can prevent persistence.

For QA, open `?analytics_test=1`. This marks all events in that tab's session as
test traffic. `?analytics_test=0` resets it. Neither marker authenticates a user.
Every event carries `analytics_traffic` (`external`, `internal`, `test`) and
`measurement_version` (`2`). Do not infer these properties for old events.

## Event definitions

| Event | Definition |
| --- | --- |
| `portfolio_viewed` | Public route rendered; funnel entry, once per route visit. Native `$pageview` remains the pageview metric. |
| `case_selected` | Explicit case-card click; records card position and placement. |
| `case_card_seen` | At least 50% of a card visible and focused for 1s, or an explicit click. Once per card/position/placement per route visit. |
| `case_viewed` | Case route rendered, with entry method (`link`, `auto_scroll`, `direct_or_external`, `history_or_navigation`). |
| `case_auto_advanced` | The existing scroll-to-next-case behavior initiated navigation; not a manual case selection. |
| `case_scroll_depth` | Case body reached 50% or 90%; once per threshold per visit. Not proof of reading. |
| `case_engaged` | At least 30 seconds while visible and focused, plus at least 50% of the case body reached. Once per visit. Not proof of reading. |
| `contact_opened` | Contact dialog actually opened, with profile, case-nav or keyboard placement. |
| `contact_intent` | Explicit Telegram/email link click or successful email copy. An intention, not a confirmed message or lead. |
| `resume_opened` | Resume link clicked. Not a confirmed download or read. |
| `social_opened` | LinkedIn/Behance link clicked; not included in contact intent. |

The engagement timer is capped between samples to avoid counting browser suspension.
Background/unfocused time is excluded. Custom actions can change native bounce and
session-duration behavior; avoid comparing those metrics across instrumentation versions.

## Reporting

Use the production host, existing test-account filters and native bot classification.
Exclude internal/test traffic. For version-2 action funnels, require
`measurement_version = 2` and `analytics_traffic = external`. Keep historical
pageviews as a separate legacy period rather than interpreting missing new events as zero conversion.

Use ordered, same-session funnels. Report step counts as well as percentages.
Case-to-contact funnels must keep the same case identifier when evaluating a case.
Case selection rates use `case_card_seen` as the exposure denominator, matching
card slug, position and placement; card clicks alone cannot show that a lower-position cover is worse. Do not compare raw case opens as
unbiased interest, particularly when automatic next-case navigation is included.

## Tagged links to distribute

Use these for new links; existing visits cannot be attributed retroactively.
Each is a short path on the site that redirects (307) to the home page with its
`utm_*` tags; the mapping lives in `SHORT_LINKS` in `next.config.ts`. One link per
placement, so `utm_content` tells apart the profile, a post and a direct message
on the same network. PostHog records the tags on the first pageview; break
`contact_intent` down by `utm_source` / `utm_content` to see which placement
brings people who get in touch.

| Placement | Link |
| --- | --- |
| Resume (RU PDF) | `https://lopatinanton.vercel.app/cv` |
| Resume (EN PDF) | `https://lopatinanton.vercel.app/cv-en` |
| Telegram profile / bio | `https://lopatinanton.vercel.app/tg` |
| Telegram message to a recruiter | `https://lopatinanton.vercel.app/dm` |
| LinkedIn profile (RU audience) | `https://lopatinanton.vercel.app/in` |
| LinkedIn profile (EN audience) | `https://lopatinanton.vercel.app/in-en` |
| LinkedIn post | `https://lopatinanton.vercel.app/post` |
| Behance profile (RU) | `https://lopatinanton.vercel.app/be` |
| Behance profile (EN) | `https://lopatinanton.vercel.app/be-en` |
| Job application form (hh.ru etc.) | `https://lopatinanton.vercel.app/hh` |

To add a placement, add a row to `SHORT_LINKS` and here. Do not reuse a path the
site already serves (`/work`, `/en`, `/about`, `/playground`, `/admin`, `/lab`).

Do not put names, email addresses or other personal data in campaign parameters.
