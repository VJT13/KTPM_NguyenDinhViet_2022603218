# Phase 02: Shop Gamification Clean-up
Status: ⬜ Pending
Dependencies: [Phase 01](phase-01-ui.md)

## Objective
Remove pay-to-win elements (Time Freeze, Hints, Double Stars, Skip) from the Shop to ensure Leaderboard integrity, focusing on aesthetic upgrades and song unlocks instead.

## Implementation Steps
1. [ ] Remove UI references to gameplay-altering power-ups in the `app/shop/page.tsx` or related components.
2. [ ] Audit `UserContext` and backend logic for removing these fields from active inventory items or gracefully deprecating them if users already own them.
3. [ ] Edit `LanguageContext.tsx` to remove keys related to the deprecated items.
4. [ ] Ensure Quests (Daily/Weekly) don't require the usage of these removed power-ups. Replace them with alternatives if they exist.

## Files to Modify
- `app/shop/page.tsx`
- `contexts/UserContext.tsx`
- `contexts/LanguageContext.tsx`
- `app/api/user/route.ts` (if applicable)

---
Next Phase: [Phase 03](phase-03-flashcards-ui.md)
