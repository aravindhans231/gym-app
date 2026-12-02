# Gym Plan

A phone app (iOS and Android) that asks three quick questions and builds a
weekly gym plan for you, then shows what to do today. Each exercise has a
demo video. Everything is saved on your phone; there are no accounts.

## What's in it so far

- **Quiz**: experience level, training days per week (2–6) and a main focus
  (overall, arms, chest, back, shoulders, legs or glutes).
- **Plan generator**: builds the week from solid basics (squat, deadlift,
  bench, rows, presses, pull-ups) and adds extra work for your focus. The
  rules follow ACSM and NSCA guidelines, see [SOURCES.md](SOURCES.md).
- **Your week**: every training day, sets × reps, rest times and tips.
- **Today**: today's workout (or a rest day and what's next).
- **Watch demo**: every exercise opens a how-to video.

Coming next: logging workouts, weekly body-weight chart, training-day heat map.

## Try it on your phone

1. Install **Expo Go** on your phone (App Store or Google Play).
2. On a computer, install [Node.js](https://nodejs.org) (the LTS version).
3. Download this project, open a terminal in its folder, and run:
   ```
   npm install
   npx expo start
   ```
4. A QR code appears. On iPhone, scan it with the Camera app. On Android,
   scan it from inside Expo Go. The phone and computer need to be on the same
   Wi‑Fi.

## For developers

```
npm test              # plan engine tests (Node's built-in test runner)
npm run typecheck     # TypeScript
npm run check-videos  # make sure every demo video still exists
```

- `src/app/` — screens (Expo Router)
- `src/lib/planEngine.ts` — quiz answers → weekly plan
- `src/lib/exercises.ts`, `src/lib/videos.ts` — exercise library and demo videos
- `src/lib/storage.ts` — on-device storage (AsyncStorage)
