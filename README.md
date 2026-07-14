# nife.io A/B Testing Demo App

A small password-generator React app, structured exactly like
`rahul-nife/react_password_generator` (same Dockerfile pattern, same
`nife.toml` shape) so nife.io's own build detection picks it up the same
way. The only thing added is real, automatic A/B test tracking.

## What it does

- On every page load, it POSTs a real `view` event to
  `https://devapi.nife.io/api/v1/abtest/track` for whichever variant this
  pod is running as (`a` or `b`) — no curl calls needed once it's deployed.
- On every click of the "Generate Password" button, it POSTs a real
  `conversion` event the same way. This demo treats "generated a password"
  as its success metric — swap this for your own app's real conversion
  event (signup complete, purchase complete, etc.).
- It shows a "Variant A" / "Variant B" badge in the corner so you can
  visually confirm the two deployed pods are actually running as different
  variants (proves `REACT_APP_VARIANT` is wired correctly).

## Setup

1. Push this folder to a new GitHub repo (e.g. `nife-abtest-demo-app`).
2. In `nife.toml`, set `app` and `github` to your repo's values.
3. In `nife.toml`'s `[env]` block, set `REACT_APP_APP_NAME` and
   `REACT_APP_ORG_SLUG` to match the appName/orgSlug you'll use when you
   configure A/B testing for this app on the nife.io dashboard.
4. Deploy it on nife.io from the GitHub repo, same as any other app.
5. On the dashboard, configure A/B testing for the app (this creates the
   variant-a/variant-b Deployments+Services and injects `VARIANT`/
   `REACT_APP_VARIANT` automatically — you don't set that one yourself).
6. Open the app's public URL a bunch of times, click "Generate Password" a
   few times. Watch `getABTestResults` on the dashboard — Users/Conversions
   should climb on their own.
7. Statistical significance (needed before "Declare Winner" is enabled)
   requires **at least 100 tracked views per variant** — that's a real
   requirement of the z-test in `calculateStatisticalSignificance`, not
   related to latency at all. Below 100 users per variant it will always
   report 0 significance regardless of conversion rate.

## Local dev

```
npm install
npm start
```

Without `REACT_APP_APP_NAME`/`REACT_APP_ORG_SLUG` set, tracking calls are
skipped silently (see `src/tracking.js`) so local dev doesn't spam
production with test events.
