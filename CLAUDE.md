# cafe-web: notes for Claude

- Mobile-first, always. ~95% of guests and most owners/staff use phones. Write base classes for a 360–400px screen, then add `sm:`/`md:`/`lg:` for bigger screens. Tap targets at least 44px (`min-h-11`), body text at least 16px, inputs 16px (prevents iOS zoom).
- Phones: guest pages use the bottom action bar (Menu · Book · WhatsApp), so leave `pb-28` at the bottom of guest pages. Dashboard uses bottom tabs on phones and a sidebar from `lg`.
- Users are non-technical: plain words, one main (turmeric) button per screen, pick instead of type, inline errors under the field, Undo instead of "Are you sure?" pop-ups.
- Guests never log in or pay online; actions end in "Send on WhatsApp".
- Roles: guest (no login), staff (daily tasks), owner (also prices, settings, staff). Enforce in `firestore.rules`, not only in the UI.
- Design tokens live in `src/app/globals.css` (`@theme`). Use them (`bg-cream`, `text-tea`, `bg-turmeric`, `text-clay`, `font-display`, `font-hand`); don't add raw hex in components except in illustrations.
- All user-facing text goes in `messages/*.json`; English is the fallback for missing keys.
- Data access goes through `src/lib/data/repository.ts`, which falls back to `sample.ts` when Firebase isn't configured.
- Before pushing: `npm run lint && npm run typecheck && npm run test:e2e`.
- Screen IDs (G1–G9 guest, O1–O9 owner) match `docs/screens.md`.
