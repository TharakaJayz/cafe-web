# cafe-web

Website and owner dashboard for **Spice Rock Café**, a fictional rooftop café in Ella, Sri Lanka. It's a showcase demo for tourist restaurants: guests see the menu in their language and currency, book a table and pre-order food over WhatsApp, and the owner runs the day from a phone.

About 95% of visitors are on phones, so every screen is built mobile-first and then widened for tablet and desktop.

## Stack

- Next.js 15 (App Router) + TypeScript
- Tailwind CSS 4 with the café's design tokens in `src/app/globals.css`
- next-intl: guests in English, Russian, German, French and Chinese; dashboard in English, Sinhala and Tamil (language kept in a cookie, so table QR links never change)
- Firebase: Firestore (asia-south1), Auth, Storage, App Hosting
- Playwright tests on a phone and a desktop; GitHub Actions CI

## Run it locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. Without Firebase settings the site runs in **demo mode**.

## Demo mode

With no Firebase values in `.env.local`, everything works without a backend:

- Guest pages read the sample data in `src/lib/data/sample.ts`.
- Bookings, pre-orders, ratings, menu changes, settings and staff are saved in the browser's `localStorage` (key `spice-rock-demo-v1`), so the guest site and the dashboard stay in sync in the same browser. Other browsers and devices see a fresh copy.
- Guest actions still open WhatsApp (`wa.me`) with the message filled in.

**Demo login.** Open `/owner/login`. Any email and password works. Under "Log in as (demo)" pick **Owner** (full access) or **Staff** (daily tasks only; Settings is locked and prices can't be changed).

**Reset demo data.** Sign in as the owner, open Settings and tap **Reset demo data** (shown only in demo mode). Clearing the site's data in the browser does the same.

## Switch to Firebase

1. Create a Firebase project, add a Web app, and turn on Firestore (asia-south1), Authentication (email/password) and Storage.
2. Copy `.env.example` to `.env.local` and fill in the values from Project settings → Your apps. Never commit `.env.local`.
3. Create the owner and staff accounts in Authentication and give them roles as described in `firestore.rules`.
4. Deploy the security rules: `npx firebase-tools deploy --only firestore:rules,storage`.
5. Restart `npm run dev`. The site now reads and writes `restaurants/{NEXT_PUBLIC_RESTAURANT_ID}`, the demo login is replaced by real sign-in, and the "Reset demo data" button disappears.

Known gaps in Firebase mode are marked `TODO(firebase)` and `TODO(maps)` in the code (staff invites, public slot counts, packs, Google Maps embed, weekly Google rating tally).

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Local dev server |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |
| `npm run test:e2e` | Playwright tests (phone + desktop). Run `npx playwright install chromium` once first. |

## Project layout

```
src/app/(guest)/        Guest site: home, menu, book, preorder, rate
src/app/owner/          Owner and staff dashboard
src/components/         UI pieces (guest, menu, owner, ui)
src/lib/data/           Types, sample data and the Firestore repository
src/i18n/ + messages/   Languages and translations
firestore.rules         Who can read and write what (owner vs staff vs guest)
docs/                   Design and screen decisions
```

## Status

| Area | State |
|---|---|
| Home (G1), Menu (G2), Dish details (G3), 404 (G9) | Built |
| Book (G4) and Request sent (G5) | Built |
| Pre-order (G6) and Order sent (G7) | Built |
| Rate your meal (G8) | Built |
| Owner: Log in (O1), Today (O2), Bookings (O3), Pre-orders (O4) | Built |
| Owner: Menu (O5), Add or edit dish (O6), Specials and events (O7) | Built |
| Owner: Feedback (O8), Settings with QR codes (O9), phone More screen | Built |
| Languages | Guest: EN, RU, DE, FR, ZH. Dashboard: EN, SI, TA (SI and TA need a native-speaker read-through) |
| Responsive and accessibility checks | Playwright overflow, navigation and dialog checks on phone and desktop; Lighthouse mobile below |
| Firebase | Wired, with a demo-mode fallback; project not created yet |

Lighthouse (mobile, production build): Home 100 / 100 / 100 / 100, Menu 100 / 100 / 100 / 100, Book 100 / 100 / 100 / 100 (Performance / Accessibility / Best practices / SEO), CLS 0.
