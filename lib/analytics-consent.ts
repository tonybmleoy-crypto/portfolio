// Preference storage is essential to remember a visitor's explicit choice.
export const CONSENT_KEY = "portfolio_analytics_consent";
export const CONSENT_VERSION = "1";
export const CONSENT_DAYS = 180;
export const CONSENT_CHANGED = "portfolio:analytics-consent";
export const OPEN_COOKIE_SETTINGS = "portfolio:cookie-settings";
export type AnalyticsConsent = "accepted" | "denied" | null;
type ConsentRecord = { version: string; choice: Exclude<AnalyticsConsent, null>; chosenAt: number; expiresAt: number };
let memoryChoice: ConsentRecord | null = null;
let memoryOnly = false;

function validRecord(value: string | null): ConsentRecord | null {
  if (!value) return null;
  try {
    const record = JSON.parse(value);
    const now = Date.now();
    if (record.version !== CONSENT_VERSION || !["accepted", "denied"].includes(record.choice) ||
      !Number.isFinite(record.chosenAt) || !Number.isFinite(record.expiresAt) ||
      record.chosenAt > now || record.expiresAt <= now ||
      record.expiresAt - record.chosenAt > CONSENT_DAYS * 86_400_000) return null;
    return record;
  } catch { return null; }
}

export function getAnalyticsConsent(): AnalyticsConsent {
  if (typeof window === "undefined") return null;
  if (memoryOnly) return validRecord(JSON.stringify(memoryChoice))?.choice ?? null;
  try {
    const raw = window.localStorage.getItem(CONSENT_KEY);
    const record = validRecord(raw);
    if (raw && !record) window.localStorage.removeItem(CONSENT_KEY);
    return record?.choice ?? null;
  } catch {
    return validRecord(JSON.stringify(memoryChoice))?.choice ?? null;
  }
}

export function setAnalyticsConsent(choice: Exclude<AnalyticsConsent, null>) {
  const chosenAt = Date.now();
  memoryChoice = { version: CONSENT_VERSION, choice, chosenAt, expiresAt: chosenAt + CONSENT_DAYS * 86_400_000 };
  try {
    window.localStorage.setItem(CONSENT_KEY, JSON.stringify(memoryChoice));
    memoryOnly = false;
  } catch {
    memoryOnly = true;
    // A blocked store keeps the choice only for this page; the next load asks again.
  }
  window.dispatchEvent(new Event(CONSENT_CHANGED));
}

export function subscribeAnalyticsConsent(listener: () => void) {
  const storage = (event: StorageEvent) => {
    if (event.key === CONSENT_KEY || event.key === null) listener();
  };
  window.addEventListener(CONSENT_CHANGED, listener);
  window.addEventListener("storage", storage);
  window.addEventListener("focus", listener);
  document.addEventListener("visibilitychange", listener);
  // Catch expiry even when a page stays open for a long time.
  const timer = window.setInterval(listener, 60_000);
  return () => {
    window.removeEventListener(CONSENT_CHANGED, listener);
    window.removeEventListener("storage", storage);
    window.removeEventListener("focus", listener);
    document.removeEventListener("visibilitychange", listener);
    window.clearInterval(timer);
  };
}

/** Remove only this project's SDK storage, including identities from before consent existed. */
export function clearAnalyticsStorage() {
  if (typeof window === "undefined") return;
  const token = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!token) return;
  const belongsToProject = (key: string) => key.startsWith(`ph_${token}_`) || key === `__ph_opt_in_out_${token}`;
  for (const storeName of ["localStorage", "sessionStorage"] as const) {
    try {
      const storage = window[storeName];
      const keys = Array.from({ length: storage.length }, (_, index) => storage.key(index));
      keys.forEach((key) => { if (key && belongsToProject(key)) storage.removeItem(key); });
    } catch { /* Browser storage may be blocked. */ }
  }
  try {
    const names = document.cookie.split(";").map((part) => part.trim().split("=")[0]).filter(belongsToProject);
    const hostParts = window.location.hostname.split(".");
    const domains = ["", ...hostParts.map((_, index) => hostParts.slice(index).join(".")).filter((domain) => domain.includes("."))];
    for (const name of names) for (const domain of domains) {
      document.cookie = `${name}=; Max-Age=0; Path=/; SameSite=Lax${domain ? `; Domain=${domain}` : ""}`;
    }
  } catch { /* Cookie access may also be blocked. */ }
}
