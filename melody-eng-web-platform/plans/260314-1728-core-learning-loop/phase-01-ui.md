# Phase 01: UI Decluttering & Re-routing
Status: ⬜ Pending
Dependencies: None

## Objective
Hide features that are not ready (Duo Mode, AI Mentor) from the navigation to declutter the UI for new users and focus on core learning.

## Implementation Steps
1. [x] Update Sidebar/Navigation links to hide or comment out "Duo Mode" & "AI Mentor".
2. [x] Review Landing Page to ensure "Duo Mode" and "AI Mentor" are temporarily removed from feature lists.
3. [x] Check User Onboarding flow / Redirects so users don't land on hidden pages.
4. [x] Clean up redundant console logs or unused dev imports related to these hidden features.

## Files to Modify
- `app/layout.tsx` or `components/Navigation.tsx` (or whatever renders the sidebar/nav).
- `app/page.tsx` (Landing Page feature highlights).
- Any mobile nav menu.

---
Next Phase: [Phase 02](phase-02-shop.md)
