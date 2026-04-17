# Phase 03: Flashcard Review System (UI)
Status: ⬜ Pending
Dependencies: None

## Objective
Design and implement the UI for the Spaced Repetition (SRS) Flashcard feature that allows users to review their saved vocabulary from the "Music Analysis" learning sessions.

## Implementation Steps
1. [ ] Create a new Next.js page route at `app/review/page.tsx` or similar.
2. [ ] Build the flip-card component: Front (English Word), Back (Vietnamese Meaning, IPA, Example Sentence).
3. [ ] Add SRS feedback buttons ('Hard', 'Good', 'Easy').
4. [ ] Implement a progress bar (e.g., 0/10 words reviewed today) and a completion screen.

## Files to Create/Modify
- `app/review/page.tsx` (Main review screen)
- `components/Flashcard.tsx` (The flippable card UI)
- `contexts/LanguageContext.tsx` (Add translations for "Review", "Flip Card", "Hard/Good/Easy")

---
Next Phase: [Phase 04](phase-04-flashcards-logic.md)
