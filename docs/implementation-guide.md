# cafe-web: full UI implementation guide (for Claude Code)

You are implementing the complete UI of **Spice Rock Café**, a fictional rooftop café in Ella, Sri Lanka. It's a showcase demo for tourist restaurants. Work in this repository (`TharakaJayz/cafe-web`) on the developer's machine, one feature branch and one pull request at a time, and finish with everything merged into a `dev` branch.

Read this whole file before starting. Then read `CLAUDE.md`, `README.md`, `docs/design.md` and `docs/screens.md` in the repo.

---

## 1. Inputs

| Input | Where | What it's for |
|---|---|---|
| This guide | `docs/implementation-guide.md` (copy it there in step 0) | Plan, rules, acceptance criteria |
| Clickable prototype | `docs/prototype/spice-rock-prototype.html` (copy it there in step 0) | **Source of truth for screens, content, copy, flows and behaviour.** Open it in a browser. The black bar at the top and the "All screens and user flows" page are review tools only: don't build them. |
| Existing code | `feat/initial-setup` branch (PR #1) | Next.js 15 + TypeScript + Tailwind 4 + next-intl + Firebase setup, design tokens, home (G1), menu (G2, G3), 404 (G9), owner dashboard shell, placeholder pages, Firestore rules, Playwright tests, CI |

**Important:** the prototype was drawn at desktop size only. About 95% of guests and most owners/staff use phones. Build every screen **mobile-first** and make it look intentional at every width (section 5). Where the prototype's desktop layout doesn't fit a phone, design the phone version using the patterns in section 5. Don't shrink the desktop layout.

---

## 2. Ground rules

1. Follow `CLAUDE.md` in the repo. It wins over this guide if they ever conflict.
2. Reuse what exists: design tokens in `src/app/globals.css`, `Button`/`ButtonLink`/`Chip`/`Reveal`, `DishArt`/`HillsScene`/`Wave`, `formatPrice`/`localized`/`openState`/`whatsappLink`, the repository in `src/lib/data/repository.ts`. Extend them; don't duplicate them.
3. No raw hex in components (illustrations excepted). No new UI libraries unless listed here. Allowed new packages: `qrcode` (QR codes, O9), `zod` (form validation). Ask the developer before adding anything else.
4. All user-facing text goes in `messages/en.json` first. Add RU/DE/FR/ZH for guest strings and SI/TA for owner strings where you can translate confidently; English fallback covers the rest.
5. Guests never log in or pay. Every guest action ends with **Send on WhatsApp** (opens `wa.me` with the message pre-filled) and also saves the request so the owner sees it in the dashboard.
6. Plain words for non-technical users. One main (turmeric) button per screen. Pick instead of type. Errors appear inline under the field and the field keeps its value. Owner actions show an **Undo** toast instead of "Are you sure?" pop-ups.
7. Accessibility: semantic HTML, labels on every input, visible focus, `aria-live` for toasts and errors, keyboard-usable dialogs (focus trap, Esc closes), colour contrast AA, everything works with `prefers-reduced-motion`.
8. Never commit secrets. `.env.local` stays local.

---

## 3. Git workflow (follow exactly)

### Step 0: set up `dev` (branch `chore/dev-setup`)
```bash
git fetch origin
git checkout main && git pull
git checkout -b dev && git push -u origin dev
gh pr edit 1 --base dev          # retarget PR #1 (feat/initial-setup) to dev
gh pr checks 1 --watch           # wait for CI
gh pr merge 1 --squash --delete-branch
git checkout dev && git pull
git checkout -b chore/dev-setup
```
In `chore/dev-setup`:
- Copy this guide to `docs/implementation-guide.md` and the prototype to `docs/prototype/spice-rock-prototype.html`.
- In `.github/workflows/ci.yml`, run CI on pushes to `dev` as well as `main`.
- Open the PR into `dev`, wait for CI, merge.

### Every feature after that
```bash
git checkout dev && git pull
git checkout -b feat/<name>
# ...implement, commit in small logical commits...
npm run lint && npm run typecheck && npm run build && npm run test:e2e
git push -u origin feat/<name>
gh pr create --base dev --title "<title>" --body "<what changed, screens covered, screenshots/notes, how it was tested>"
gh pr checks --watch
gh pr merge --squash --delete-branch
```
Rules:
- **One branch and one PR per feature** in the order of section 6. Each PR targets `dev`, never `main`.
- Only merge when lint, typecheck, build and all Playwright tests pass locally **and** CI is green. If CI fails, fix it on the same branch and push again.
- Keep PRs reviewable: each one is a coherent feature. Don't mix unrelated refactors in.
- Commit messages: imperative, short subject line (for example `Add booking form with inline validation`).
- If a later feature needs a change to something already merged, make it in the later branch and say so in the PR body.
- **Don't merge `dev` into `main`.** The developer does that after reviewing.
- At the end, post a summary (section 8).

---

## 4. Architecture decisions for this round

The Firebase project doesn't exist yet. Everything must work fully **without Firebase**, with the same code paths ready for Firebase.

### 4.1 Data layer
- Extend `src/lib/data/types.ts` with `Booking`, `PreOrder`, `OrderItem`, `Feedback`, `StaffMember`, `Settings` (hours, booking slots, max guests per slot, holiday closures, rates, WhatsApp number, restaurant details) and status types:
  - Booking: `new | confirmed | declined`
  - Pre-order: `new | preparing | ready | collected`
  - Feedback: `handled: boolean`
- Add write/read functions to the repository: `createBooking`, `listBookings`, `updateBookingStatus`, `createPreOrder`, `listPreOrders`, `advancePreOrder`, `createFeedback`, `listFeedback`, `markFeedbackHandled`, `setSoldOut`, `saveDish`, `deleteDish`, `saveSpecial`, `saveEvent`, `deleteEvent`, `saveSettings`, `setStatus` (open / fullyBookedTonight / preordersOn).
- **Firebase mode** (env configured): use Firestore with the layout already in `firestore.rules`. Update the rules if a field changes, and keep staff restrictions there.
- **Demo mode** (no env): a **demo store** in the browser (`src/lib/data/demo-store.ts`) seeded from `sample.ts`, persisted in `localStorage` under one versioned key (`spice-rock-demo-v1`), wrapped in try/catch with an in-memory fallback. Guest pages and the dashboard read and write it, so a booking sent on the guest site appears in the owner's Bookings list, a sold-out switch greys the dish on the menu, and so on, exactly like the prototype. Add a small "Reset demo data" button in Settings (owner) in demo mode only.
- Server components keep reading through the repository. Client components that need live demo data use a `useDemoStore` hook (subscribe/notify), so changes show without a reload.

### 4.2 Auth and roles
- Roles: `owner` and `staff`. Guests never sign in.
- **Demo mode:** `/owner/login` accepts any email/password and has a "Log in as Owner / Staff (demo)" choice. Store the session in a cookie (`demo-session=owner|staff`). `middleware.ts` redirects `/owner/*` (except `/owner/login`) to login when there's no session.
- **Firebase mode:** Firebase Auth email/password. Role read from `users/{uid}`. Same guard.
- Provide a `RoleProvider` / `useRole()`. Staff restrictions (enforce in UI **and** in `firestore.rules`):
  - Settings (O9): locked screen with a friendly message
  - O6: price field disabled with "Only the owner can change prices"; no "Remove dish"
  - Staff accounts and exchange rates: owner only

### 4.3 Locale
Keep the cookie-based next-intl setup. The owner's language choice (EN/SI/TA) on the login screen and in the sidebar/More screen sets the same cookie. The guest menu switch keeps working.

### 4.4 WhatsApp hand-off
`whatsappLink(number, text)` builds the link. Write a helper per flow that builds a clear multi-line message, for example:
```
New table booking – Spice Rock Café
Ref: B-110
Name: Anna Keller
When: Thursday 18 December, 18:00
People: 2 · Sunset table: yes
Note: Anniversary
```
On submit: validate → save via repository → open WhatsApp in a new tab → navigate to the "sent" screen with the reference. If saving fails, show an inline error and keep the form filled.

---

## 5. Mobile responsiveness (non-negotiable)

Write base classes for a **360–400px** phone, then add `sm:` (640), `md:` (768), `lg:` (1024) and `xl:` (1280) for larger screens.

### Patterns to use
| Situation | Phone | Desktop |
|---|---|---|
| Guest navigation | Slim header (logo + short open badge) and the fixed **bottom bar** Menu · Book · WhatsApp | Full header nav + Book button + floating WhatsApp |
| Owner navigation | **Bottom tabs** Today · Bookings · Orders · Menu · More (More lists Specials, Feedback, Settings, View website, Language, Log out) | Left sidebar |
| Forms with a summary (G4, G6) | Single column; summary becomes a **sticky bottom panel** showing the key line (for example "Thu 18 Dec · 18:00 · 2 people") with the Send button; tap to expand details | Two columns, sticky summary card on the right |
| Chip groups (dates, times, categories, languages) | Horizontal scroll rows with `snap-x`, no wrapping into tall blocks | Wrap normally |
| Dialogs (dish details, photo viewer) | Bottom sheet, max 92dvh, drag handle, body scroll locked | Centred dialog |
| Kanban (O4) | Tabs New / Preparing / Ready / Collected with counts | 4 columns |
| Tables/lists (O3, O5, O8) | Stacked cards, primary action full width at the bottom of each card | Rows with actions on the right |
| Dashboard switches (O2) | Full-width cards, large switches | 3-column grid |
| Gallery | 2-column grid; viewer swipes sideways (`scroll-snap`) | Mosaic grid |

### Hard requirements
- No horizontal scrolling of the page at any width from 320px to 1920px (except intentional scroll rows).
- Tap targets ≥ 44×44px (`min-h-11`), spacing between tappable items ≥ 8px.
- Body text ≥ 16px, inputs 16px (stops iOS zoom), line length ≤ 70 characters on desktop.
- Use `dvh` units, `env(safe-area-inset-*)` padding on fixed bars, and `viewport-fit=cover` (already set).
- Fixed bottom bars must never cover content: guest pages keep `pb-28` on phones; sticky summary panels add their own bottom padding.
- Correct mobile keyboards: `inputMode="tel"`, `type="email"`, `autoComplete` on names/phones/emails, `enterKeyHint` where helpful.
- Images: `next/image` for real photos with `sizes`; SVG placeholders stay inline. No layout shift: give media an aspect ratio.
- Animations: transform/opacity only, ≤ 300 ms for UI feedback, disabled under `prefers-reduced-motion`. No scroll-jank: passive listeners, IntersectionObserver over scroll handlers where possible.
- Performance budget on a mid-range phone (Lighthouse mobile, production build): Performance ≥ 85, Accessibility ≥ 95, CLS < 0.1.

### Test at these viewports for every screen
360×740 · 390×844 (iPhone) · 412×915 (Pixel) · 768×1024 (tablet) · 1024×768 · 1440×900. Check portrait and the long-content case (many bookings, long names, a full menu category).

---

## 6. Feature branches (in order) and acceptance criteria

Use the prototype for exact content, copy, states and transitions. Screen IDs match `docs/screens.md`.

### 6.1 `feat/demo-store-and-auth`
- Types, repository write/read functions, demo store, `useDemoStore`, Firestore implementations (section 4.1).
- Demo session cookie, `middleware.ts` guard, `RoleProvider`/`useRole`, logout.
- Unit-light: Playwright test that `/owner` redirects to `/owner/login` without a session.
- **Done when:** guest and owner screens can read and write shared demo data, and route protection works.

### 6.2 `feat/guest-book` (G4 Book a table, G5 Request sent)
- Steps: 1 Pick a day (chips for the next 7 days; "Other date" opens a native date input) · 2 Pick a time (Lunch / Sunset / Dinner groups; full slots disabled and crossed out; computed from settings and existing bookings) · 3 Number of people (− / + stepper 1–12; at 12 show "More than 12? Message us on WhatsApp") and Sunset table switch · 4 Name, WhatsApp number with country code select (+94 default), optional note.
- Banners: "Fully booked tonight" (owner switch) hides evening times for today; "We're closed right now" when closed.
- Validation errors inline: no time picked, name < 2 characters, phone < 7 digits. Scroll to the first error.
- Summary: sticky card (desktop) / sticky bottom panel (phone). Send on WhatsApp → save → open WhatsApp → G5.
- G5: tick animation, reference, summary, "We'll confirm on WhatsApp within 30 minutes", Add to calendar (download an `.ics` file), Look at the menu, Back to home.
- Tests: happy path; validation errors appear and clear; fully booked tonight hides evening times.

### 6.3 `feat/guest-preorder` (G6 Pre-order, G7 Order sent)
- Pack cards (Hiker breakfast box, Hiker lunch box, Train day box) with steppers, plus "Add from the menu" rows (tea, king coconut, banana roti, pol roti) with steppers.
- When: day chips (today + 3), pick-up time chips (05:30 … 12:00), note "Order before 9 pm the night before".
- How: Pick up / Deliver to my guesthouse (guesthouse name required; note about 2 km).
- Details: name, WhatsApp number.
- Summary with line items, total in LKR and the guest's chosen currency (reuse the menu currency preference), "Pay when you collect".
- Paused banner when the owner turned pre-orders off (form disabled, WhatsApp link offered).
- G7: order number, items, time, how, total, Back to home, Change something (WhatsApp).
- Tests: add/remove items updates total; empty cart error; delivery requires guesthouse.

### 6.4 `feat/guest-rate` (G8 Rate your meal)
- Five large star buttons (radio group semantics, keyboard arrows work). Label under stars (Very poor … Excellent).
- 4–5 stars: thank-you card with "Share it on Google" (opens `googleReviewUrl`) and "Maybe later".
- 1–3 stars: textarea (required, ≥ 3 characters) + optional WhatsApp number → "Send to the owner" → saved as feedback → thank-you state.
- One rating per phone per day (store a dated flag in localStorage; show "Thanks, you've already rated today" if set).
- Tests: 5 stars shows Google button; 2 stars requires text and saves feedback.

### 6.5 `feat/guest-home-complete` (G1 finishing, G3, G9)
- Home reads open status, today's special and events from the store (demo) or Firestore.
- Gallery: tap opens a full-screen viewer (bottom sheet on phones) with swipe, Previous/Next buttons, arrow keys, Esc.
- Map: keep the placeholder card but make "Get directions" open `mapsUrl`. Leave a clear TODO for a Google Maps embed.
- Quick actions, reviews marquee, story effect: verify on phones (marquee must not cause page overflow).
- Menu (G2/G3): sold-out state reflects the store live; add allergens to dish sheet from data; deep link `/menu#<dishId>` opens the dish.
- Tests: gallery viewer opens and closes; sold-out dish greyed after toggling in the store.

### 6.6 `feat/owner-login` (O1)
- Split layout on desktop (night panel + form); on phones, the form only, with a small logo header.
- Email, password (show/hide toggle), "Stay signed in" switch (on), demo role choice (Owner / Staff), Log in, Forgot password (demo: toast "We've sent a reset link"), language chips EN / සිංහල / தமிழ்.
- Errors inline (empty email, short password). After login → `/owner`.

### 6.7 `feat/owner-today` (O2)
- Greeting with name and date. Three big switch cards: Open now · Fully booked tonight · Taking pre-orders. Each change shows an Undo toast and updates the guest site.
- Counters (new bookings, new pre-orders, feedback to read) linking to their screens.
- Quick buttons: Post today's special, Mark something sold out.
- Today's timeline: bookings and pick-ups sorted by time, with status pills. Empty state.

### 6.8 `feat/owner-bookings` (O3)
- Tabs Today / Upcoming / Past with counts. Cards: time (large), day, name, status pill ("needs reply" for new), people, sunset icon, note, reference.
- Actions: WhatsApp guest, Decline, Confirm (new only). Undo toast. Empty state with "Copy booking link" (clipboard with fallback text).

### 6.9 `feat/owner-orders` (O4)
- Desktop: 4 columns New / Preparing / Ready / Collected with counts. Phone: tabs.
- Card: order number, day + time, name, items, pick-up or guesthouse, total, WhatsApp button. One big button: Start preparing → Mark ready → Mark collected. Undo toast; "Guest told it's ready" message when moving to Ready.

### 6.10 `feat/owner-menu` (O5 Menu, O6 Add or edit dish)
- O5: dishes grouped by category; row/card with thumbnail, name, tags, price, sold-out switch (most-used action, big), Edit. Add dish button. Reorder with up/down buttons (drag is optional; buttons are required for accessibility).
- O6: photo (file input `accept="image/*"` with `capture` hint; preview; in Firebase mode upload to Storage), name (required), price LKR (owner only), category select, description, labels (vegetarian, vegan, contains nuts, contains seafood), spice level chips, translation note. Sticky save bar at the bottom. Remove dish (owner only) with Undo. Unsaved-changes guard when leaving.

### 6.11 `feat/owner-specials` (O7)
- Today's special form (dish, one line, price) with a live preview of the chalk-style board. Post → shows on home and menu.
- Events list (date, title, text, remove with Undo) and Add event form (date select, name required, details).

### 6.12 `feat/owner-feedback` (O8)
- Summary counters (ratings this week, sent to Google, waiting). Feedback cards: stars, time, text, phone or "No number left", Reply (WhatsApp), Mark as handled (Undo). Handled items dimmed and sorted last.

### 6.13 `feat/owner-settings` (O9, owner only)
- Opening hours per day, holiday closure (date range → website shows "Closed today" on those days), booking slots and max guests per slot (stepper), WhatsApp number, exchange rates (USD, EUR → menu prices update), restaurant details.
- QR codes (generate with `qrcode`): Table menu (`/menu`), Rate your meal (`/rate`), Book a table (`/book`), Pre-order (`/preorder`). Download PNG and Copy link. Printable A6 card layout via a print stylesheet.
- Staff accounts list (add name + phone, remove with Undo). In Firebase mode leave a TODO for real invites.
- Staff role sees the locked screen.
- Demo mode only: Reset demo data.

### 6.14 `feat/owner-more-and-i18n`
- Phone "More" screen: Specials and events, Feedback, Settings (lock icon for staff), View website, Language (EN/SI/TA), Log out.
- Fill Sinhala and Tamil strings for all owner screens (keep English fallback), check that Sinhala/Tamil text fits buttons and tabs on a 360px screen.

### 6.15 `chore/responsive-qa`
- Walk every screen at all viewports in section 5 and fix issues.
- Add Playwright checks that run on both `phone` and `desktop` projects: no horizontal overflow (`document.documentElement.scrollWidth <= innerWidth`) on every route; bottom bar/tabs visible only on phones; dialogs usable on phones.
- Run Lighthouse (mobile) on Home, Menu and Book against the production build; fix until the budget in section 5 is met. Put the scores in the PR body.
- Update `README.md` status table and `docs/screens.md` with anything that changed.

---

## 7. Testing expectations
- Every feature PR adds Playwright tests for its main flow and its key error state. All tests run on the `phone` (Pixel 7) and `desktop` (1440×900) projects defined in `playwright.config.ts`.
- Use roles and labels in selectors (`getByRole`, `getByLabel`), not CSS classes.
- Tests must be independent: clear the demo store in `beforeEach` (for example by visiting a page and clearing `localStorage`).
- First-time setup on the developer's Mac: `npx playwright install chromium`.

---

## 8. Definition of done
- `dev` contains every screen G1–G9 and O1–O9 (plus the phone More screen) working end-to-end in demo mode, matching the prototype's content and behaviour, built mobile-first.
- All PRs merged into `dev` with green CI; feature branches deleted.
- `npm run lint`, `npm run typecheck`, `npm run build`, `npm run test:e2e` pass on `dev`.
- No horizontal overflow at 320–1920px; Lighthouse mobile budget met on Home, Menu, Book.
- `README.md` explains demo mode, demo login, resetting demo data, and how to switch to Firebase.
- Final message to the developer lists: each PR (number, title, one line), anything deferred or not matching the prototype and why, and what's needed to go live (Firebase project, env values, rules deploy, Google Maps embed, real photos and reviews, domain).
