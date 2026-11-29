import { initializeAnalytics, watchAnalyticsConsent } from "./lib/analytics";

// Start returning, consenting browsers before hydration. Everyone else stays untracked.
watchAnalyticsConsent();
initializeAnalytics();
