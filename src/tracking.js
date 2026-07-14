// tracking.js
//
// This is the one piece of code YOU have to add to any app you want to A/B
// test on nife.io — there is no way around it. Views could theoretically be
// inferred by nife.io's own routing layer, but conversions are a business
// outcome (a signup, a purchase, "the user got value from this tool") that
// only the app itself can recognize. So: call track("view") once when the
// app loads, and call track("conversion") whenever YOUR app's success event
// happens. Everything else (which variant this is, counting, statistics,
// declaring a winner) is handled by nife.io once these calls are flowing.

const API_BASE = "https://devapi.nife.io";

// Injected automatically per-variant by nife.io when A/B testing is
// configured for this app — do NOT set this yourself in nife.toml. The
// primary/first deployment gets VARIANT=a, the cloned second deployment
// gets VARIANT=b. Defaults to "a" for local dev / before A/B testing is
// turned on, so this file works fine outside of an A/B test too.
const VARIANT = (process.env.REACT_APP_VARIANT || "a").toLowerCase();

// You set these two yourself, in nife.toml's [env] block (or the app's env
// var settings in the nife.io dashboard) — they need to match the appName
// and orgSlug you use when you configure A/B testing for this app.
const APP_NAME = process.env.REACT_APP_APP_NAME || "";
const ORG_SLUG = process.env.REACT_APP_ORG_SLUG || "";

/**
 * Fire-and-forget a view or conversion event to nife.io's A/B testing
 * tracker. Never throws — a tracking failure should never break the app for
 * a real user, it just means this one event doesn't get counted.
 *
 * @param {"view"|"conversion"} eventType
 */
export function track(eventType) {
  if (!APP_NAME || !ORG_SLUG) {
    // Not configured yet (e.g. running locally without nife.toml env vars
    // set) — skip silently instead of spamming the console on every load.
    return;
  }

  fetch(`${API_BASE}/api/v1/abtest/track`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      appName: APP_NAME,
      orgSlug: ORG_SLUG,
      variant: VARIANT,
      eventType,
    }),
  }).catch((err) => {
    // Swallow network errors — e.g. A/B testing not configured yet for this
    // app, or a transient network blip. Logged for local debugging only.
    console.warn("[nife A/B tracking] failed to record", eventType, err);
  });
}

export function getVariant() {
  return VARIANT;
}
