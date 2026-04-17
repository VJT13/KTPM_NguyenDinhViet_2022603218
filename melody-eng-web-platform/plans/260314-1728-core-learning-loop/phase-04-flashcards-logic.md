# Phase 04: Flashcard Review System (Logic)
Status: ⬜ Pending
Dependencies: [Phase 03](phase-03-flashcards-ui.md)

## Objective
Implement local storage or Context-based data management for the SRS Flashcards, ensuring that users can save vocabulary from the Analysis mode and review it effectively.

## Implementation Steps
1. [ ] Check `AnalysisMode.tsx` to ensure the "Add to Collection" button properly pushes the word data (Text, Translation, Context) to a structured `UserContext.savedVocab` array (or equivalent state).
2. [ ] Write logic in `app/review/page.tsx` that fetches `savedVocab`.
3. [ ] If the vocabulary logic doesn't exist yet, build the `savedVocab` state and persistence inside `UserContext`.
4. [ ] Build the SRS review logic:
   - "Hard": Show again tomorrow (or in a few minutes).
   - "Good": Show again in 3 days.
   - "Easy": Show again in 7 days.
5. [ ] Ensure that completing a flashcard deck properly rewards users with XP/Stars to tie it back into the gamification Loop.

## Files to Modify
- `contexts/UserContext.tsx`
- `components/AnalysisMode.tsx` (Verifying payload)
- `app/review/page.tsx` (Logic injection)

---
Next Phase: [Phase 05](phase-05-integration.md)
