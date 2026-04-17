# Plan: Core Learning Loop Optimization
Created: 2026-03-14T17:28:00+07:00
Status: 🟡 In Progress

## Overview
Based on our strategic review, we are pivoting TuneTrek to focus heavily on its core learning value. This involves creating a new Spaced Repetition (SRS) Flashcard review system, removing "pay-to-win" power-ups from the Shop to ensure Leaderboard integrity, and decluttering the UI by hiding features not yet ready for MVP (Duo Mode, AI Mentor).

## Tech Stack
- Frontend: Next.js + TailwindCSS + Framer Motion
- UI Components: shadcn/ui
- Logic: React Context for Shop/Stars, local state for Flashcards (MVP)

## Phases

| Phase | Name | Status | Progress |
|-------|------|--------|----------|
| 01 | UI Decluttering & Re-routing | ✅ Complete | 100% |
| 02 | Shop Gamification Clean-up | 🟡 In Progress | 0% |
| 03 | Flashcard Review System (UI) | ⬜ Pending | 0% |
| 04 | Flashcard Review System (Logic) | ⬜ Pending | 0% |
| 05 | Integration & Testing | ⬜ Pending | 0% |

## Phase Details

### Phase 01: UI Decluttering & Re-routing
- Hide `Duo Mode` and `AI Mentor` from the main sidebar/navigation.
- Remove them from the Landing Page feature list (if applicable).
- Ensure the user onboarding flows naturally towards `Roadmap` or `Browse`.

### Phase 02: Shop Gamification Clean-up
- Remove gameplay-altering items (`Time Freeze`, `Hint`, `Score x2`, `Skip`) from the Shop interface and underlying constant files.
- Ensure the Shop focuses purely on aesthetics (Themes) and Content (Song Packs).
- Cleanup Quests or references that implicitly require using removed power-ups.

### Phase 03: Flashcard Review System (UI)
- Create a new route/component within `app/collection` or `app/analysis/review` for the Flashcard UI.
- Design an intuitive "Flip Card" interface (Front: English Word, Back: Vietnamese Meaning + IPA + Example).
- Add Action buttons: "Hard", "Good", "Easy" to simulate SRS feedback.

### Phase 04: Flashcard Review System (Logic)
- Connect the Flashcard UI to the user's saved vocabulary (`UserContext` or local storage).
- Implement a basic spaced-repetition algorithm (or a randomized review pool for MVP) to fetch words that need review.
- Update word mastery stats upon review completion.

### Phase 05: Integration & Testing
- Make sure "Add to Collection" seamlessly feeds into the Flashcard system.
- Test Shop purchases with the remaining valid items.
- Verify UI routing doesn't lead to 404s for the hidden features.

## Quick Commands
- Start Phase 1: `@/code phase-01`
- Check progress: `@/next`
- Save context: `@/save-brain`
