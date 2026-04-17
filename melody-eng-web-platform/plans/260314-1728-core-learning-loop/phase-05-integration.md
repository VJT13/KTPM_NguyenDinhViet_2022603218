# Phase 05: Integration & Testing
Status: ⬜ Pending
Dependencies: [Phase 04](phase-04-flashcards-logic.md)

## Objective
Ensure all modified components (hidden pages, clean Shop, new Review Flashcards) integrate seamlessly with the existing application platform.

## Implementation Steps
1. [ ] Perform routing tests to verify `Duo Mode` & `AI Mentor` URLs gracefully handle unauthorized access or redirect safely when hidden.
2. [ ] Test the newly cleaned Shop: Buy the "Classic Rock Collection" (or similar premium content) to verify it unlocks without errors, given the absence of power-up logic.
3. [ ] Test the "Add to Collection" feature in `AnalysisMode` repeatedly, and confirm those words populate into `app/review/page.tsx` correctly.
4. [ ] Play through multiple flashcards, test "Hard/Good/Easy" behavior, and check whether XP/Stars are granted successfully upon finishing.
5. [ ] Check existing Daily/Weekly Quests to confirm they are achievable without the deprecated power-ups.

## Notes
- Validate UX flows carefully. When a player finishes a song, make sure the "Shop" up-sell button isn't offering a Hint or Time Freeze bundle anymore.
- No new NPM packages should be required unless we opt for a specific Spaced-Repetition-System library (like `supermemo2` logic, though custom logic is preferred).

---
Next Phase: N/A - Completion
