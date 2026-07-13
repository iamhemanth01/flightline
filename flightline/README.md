# Flightline — Deployment Guide

## What's in this folder
- `index.html` — the app itself (trip input, rule-based checklist, phase tracking)
- `manifest.json` — makes the app installable (PWA)
- `sw.js` — service worker, enables offline use
- `icon-192.png`, `icon-512.png`, `icon-512-maskable.png` — app icons

## Cloud data setup (Supabase — free tier)

Trip data is stored in a free Supabase Postgres database rather than locally after sign-in. Supabase provides both auth and the database, so Netlify Identity/Blobs/Database aren't used at all anymore — Netlify just hosts the static files. The browser talks to Supabase directly (`auth.js` / `index.html`), and Row Level Security (RLS) makes sure a signed-in user can only ever see or write their own rows.

**Setup:**
1. Create a free project at https://supabase.com (no credit card required).
2. In your Supabase project, go to **SQL Editor → New query**, paste the contents of `supabase-setup.sql` from this folder, and run it. This creates the `trips` and `profiles` tables and their RLS policies.
3. In **Project Settings → API Keys**, use the **Publishable key** (`sb_publishable_...`). If your project only shows the legacy `anon`/`service_role` keys, click **Create new API keys** first to generate the new publishable/secret pair — Supabase is deprecating the legacy JWT-based keys by the end of 2026. Copy the Project URL too.
4. Open `auth.js` and fill in `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` with those values. (The publishable key is meant to be public — it only grants what your RLS policies allow. Never put the **secret** key, `sb_secret_...`, in client-side code — that one bypasses RLS entirely.)
5. Email/password sign-up is enabled by default in Supabase Auth (**Authentication → Providers → Email**). If you want to skip email confirmation for quick testing, you can turn off "Confirm email" there.
6. Deploy this folder to Netlify (or any static host) as-is — there's no build step, no functions, and no Netlify-side setup required.

**To inspect the data:** Supabase dashboard → your project → **Table Editor** → `trips` / `profiles` — a real row/column view you can filter and edit directly.

For existing browser-only data, sign in once after deployment. The app moves those trips to the new cloud account and removes the previous local copy after a successful save.

## Included app sections
- **Home** — the existing personalized before/during/after checklist.
- **Trips** — automatically groups every saved trip into ongoing, upcoming, and past trips.
- **Profile** — shows basic trip stats and lets the traveler save a display name.

## Phase 2 — Host it (free, ~15 minutes)

**Option A: Firebase Hosting** (recommended, plays nicely with Play Store's domain verification later)
1. Install the Firebase CLI: `npm install -g firebase-tools`
2. `firebase login`
3. From this folder: `firebase init hosting` — choose "Use an existing project" or create a free one, set the public directory to `.` (this folder)
4. `firebase deploy`
5. You'll get a live HTTPS URL like `https://your-project.web.app`

**Option B: Netlify** (drag-and-drop, even simpler)
1. Go to https://app.netlify.com/drop
2. Drag this whole `flightline` folder into the browser window
3. You'll get a live HTTPS URL instantly

Either way — **note down the URL**, you'll need it for the next step.

## Phase 3 — Package as an Android app

1. Go to https://www.pwabuilder.com
2. Paste your hosted URL and click "Start"
3. PWABuilder will score your PWA — with the manifest and service worker already included here, it should score well
4. Click "Package for stores" → Android
5. Download the generated Android App Bundle (`.aab`) and the `assetlinks.json` file it gives you
6. Upload `assetlinks.json` to your hosted site at the exact path `/.well-known/assetlinks.json` (in Firebase: drop it in this folder before deploying; in Netlify: same, then redeploy)
   - This proves you own the domain, which removes the browser address bar and makes the app feel fully native

## Phase 4 — Google Play Console

1. Go to https://play.google.com/console
2. For your first round of testing with friends/family, consider the **free hobbyist/limited-distribution account** (no $25 fee, no ID needed, capped at 20 devices) — good enough to get real feedback fast
3. When ready to go public: standard account ($25 one-time fee + identity verification)
4. Create the app, fill in the store listing (title, description, screenshots, icon, privacy policy URL, content rating, data safety form), upload the `.aab`

## Phase 5 — Closed testing (mandatory, 14 days)

- Recruit at least 12 real people who will actually open and use the app across 14 *consecutive* days (not just install it once)
- After the 14 days, apply for production access — you'll be asked what feedback you got and what you changed, so actually make at least one update based on real feedback during this window

## Phase 6 — Publish

Submit for production review (usually hours to a few days), then it's live.

---

**Testing locally right now:** just open `index.html` directly in a mobile browser, or use "Add to Home Screen" — no deployment needed to try it out first.
