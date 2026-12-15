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

Open http://localhost:3000. Without Firebase settings the site runs on the sample data in `src/lib/data/sample.ts`.

## Connect Firebase (later)

1. Create a Firebase project, add a Web app, and turn on Firestore (asia-south1), Authentication (email/password) and Storage.
2. Copy `.env.example` to `.env.local` and fill in the values from Project settings → Your apps.
3. Deploy the security rules: `npx firebase-tools deploy --only firestore:rules,storage`.
4. Restart `npm run dev`. Pages now read from `restaurants/{NEXT_PUBLIC_RESTAURANT_ID}`.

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
| Home (G1), Menu with dish details (G2, G3), 404 (G9) | Built |
| Book (G4–G5), Pre-order (G6–G7), Rate (G8) | Placeholder pages |
| Owner dashboard (O1–O9) | Responsive shell and placeholder pages |
| Firebase | Wired with sample-data fallback; project not created yet |
