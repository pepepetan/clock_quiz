# CODEX Review

## Findings

1. High: secret rewards are unreachable in the current implementation (`js/trains.js:197-212`).
   `processUnlocks()` skips every entry with `secret: true`, so the secret title conditions at `js/trains.js:90-107` and secret stamp conditions at `js/trains.js:163-180` are never evaluated. In Playwright, `Trains.processUnlocks({ mode: 'A', option: '30q', difficulty: 'hard', score: 30, total: 30, accuracy: 100, isAllCorrect: true })` did not unlock `ドクターイエロー`, and reaching `totalCorrect = 400` still did not unlock `リニアモーターカー` or `大宮駅`.
   Suggested fix: evaluate all unlock conditions in `processUnlocks()` and keep the `secret` flag only for hidden presentation in the zukan.

2. Medium: secret titles still would not become the current title even after fixing unlocks (`js/trains.js:214-233`).
   `getHighestUnlockedTitle()` filters to non-secret titles only, so a secret title can never become the highest/current title shown on the title or result screens.
   Suggested fix: rank across the full `TITLES` array, or maintain an explicit display-order list that includes secret titles.

3. Medium: partial or older `localStorage` data can crash the option screen (`js/storage.js:21-29`, `js/app.js:142-167`).
   `Storage.load()` only performs a shallow merge with `DEFAULT`. If stored data is missing nested keys, later code assumes they exist. Reproduction: storing `{"bestScores":{"modeA":{"10q":5}}}` and opening mode B causes `buildOptionScreen()` to throw `Cannot read properties of undefined (reading '1m')`.
   Suggested fix: deep-merge nested objects like `bestScores`, or run a schema migration before returning loaded data.

4. Medium: mode B can produce impossible result stats when timeout lands during the correct-answer delay (`js/app.js:289-309`, `js/app.js:381-394`).
   `onCorrect()` increments `score` immediately, but `currentIndex` is incremented 700 ms later. If `endQuizB()` fires in that window, it uses a stale `currentIndex` as `total`. Reproduction returned `{ score: 5, total: 4, accuracy: 125 }`.
   Suggested fix: track answered-count separately from the delayed transition, or advance the question/result counters before scheduling the animation delay.

## Current Status

- Core browser flow works: title screen, zukan, mode A start, wrong-answer retry, and correct-answer progression all behaved correctly in Playwright.
- Asset loading looked healthy in the checked flows: title/stamp images rendered and the service worker cache populated expected app assets.
- The browser console is not clean yet: first load still reports a `favicon.ico` 404 and a deprecation warning for `apple-mobile-web-app-capable` in `index.html:6`.

## Verification

- Verified on 2026-03-10 with Playwright against `http://127.0.0.1:4173/`.
- Manual flow checked: title -> zukan -> title -> mode A / easy / 10 questions -> wrong answer -> correct answer.
- Targeted runtime checks used `Trains.processUnlocks()`, `Storage.load()` with partial saved data, and a forced mode-B timeout race.
- No dedicated automated test suite was found in this repository during the review.
