# 11:11 Fitness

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
- **Today**: today's workout. Tap each set as you finish it; a rest timer
  starts on its own (rest times come from the plan). "Finish workout" marks
  the day as trained. On a rest day you can choose to do the next workout early.
- **Exercise cards**: a short looping demo (start and end position) right on
  the card, a small body diagram showing the muscle worked, and a link to a
  full how-to video.
- **Move days**: Thursday is leg day by default; any workout can be moved to
  another day in the Week tab, with a warning if two sessions for the same
  muscles end up back to back.
- **Catch up**: if you miss a planned workout, the next day offers it as a
  catch-up (do it instead of that day's session, or skip it). Only the most
  recent miss is offered, from the last 6 days, with a heads-up if it would
  train the same muscles two days in a row. Missed days stay marked on the
  heat map.
- **Progress**: a heat map of the days you trained, sessions this week, week
  streak, and a weekly body-weight log with a chart (one weigh-in per week;
  logging again the same week replaces it).
- **Gym reminder** (More tab): pick a time; you're reminded on your training
  days. The phone app build schedules real notifications that ring like an
  alarm and follow the plan when days move. The web app adds a repeating
  event to Google Calendar instead (a web app can't ring while it's closed).
- **Backup** (More tab): save everything to one file and restore it on a new
  phone. There's no login; data stays on the phone.

## Install it on an Android phone (no computer needed)

Open **https://aravindhans231.github.io/gym-app/** in Chrome, then tap
**Install app** in the More tab (or Chrome's ⋮ menu → *Add to Home screen* →
*Install*). It gets its own icon, opens full screen and works offline.
Rebuild with `node scripts/build-pwa.mjs` (writes `docs/`, which GitHub Pages
serves). App icons come from `python3 scripts/make-icons.py`.

## Build a real Android app (APK)

Needs a free Expo account. `npx eas-cli@latest build -p android --profile preview`
builds an APK in Expo's cloud (see `eas.json`); open the link it prints on the
phone to install. This build rings reminders through the phone's alarm system.

## Try it without installing anything

`node scripts/build-web-preview.mjs` builds the whole app as one HTML file
(`dist-preview/index.html`) that runs in any phone browser. Data is saved in
that browser.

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
- `src/lib/workoutLog.ts`, `src/lib/bodyweight.ts` — workout log, heat map, streaks, weigh-ins (tested in `progress.test.ts`)
- `src/lib/storage.ts` — on-device storage (AsyncStorage)
