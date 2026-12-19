# Screens

## Guest (no login)
- **G1 Home**: hero, quick actions, signature dishes, today's special and events, story, hiker pre-order banner, reviews, gallery, hours and directions
- **G2 Menu** (table QR codes open this): language and currency chips, search, filters, sticky categories, dish rows
- **G3 Dish details**: bottom sheet on phones, dialog on desktop
- **G4 Book a table** → **G5 Request sent**
- **G6 Pre-order** → **G7 Order sent**
- **G8 Rate your meal**: 4–5 stars to Google, 1–3 stars private to the owner
- **G9 Not found**

## Owner and staff
- **O1 Log in**
- **O2 Today**: open / fully booked / pre-orders switches, counts, quick actions, timeline
- **O3 Bookings**, **O4 Pre-orders**, **O5 Menu**, **O6 Add or edit dish**, **O7 Specials and events**, **O8 Feedback**
- **O9 Settings** (owner only): hours, booking limits, exchange rates, WhatsApp number, table QR codes, staff accounts

Staff can do daily tasks but can't change prices, settings or staff accounts.

## Phone-only screen
- **More** (`/owner/more`): the fifth bottom tab. Specials and events, Feedback, Settings (locked for staff), View website, dashboard language, Log out.

## Responsive rules
- Base styles are for 360–400px; `sm`, `md` and `lg` add layout for larger screens.
- Guest pages: bottom action bar (Menu · Book · WhatsApp) on phones, hidden from `lg`; hidden on Book and Pre-order, which have their own sticky summary.
- Dashboard: bottom tabs (Today · Bookings · Orders · Menu · More) below `lg`, sidebar from `lg`.
- Dialogs: bottom sheets on phones, centred dialogs on desktop. Esc closes, focus stays inside, and they fit the screen height.
- Checked for no horizontal scroll at 320, 360, 390, 412, 768, 1024, 1440 and 1920px (`tests/e2e/responsive.spec.ts`).
