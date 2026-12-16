# Stimuler · Onboarding by category (New Year 2027)

One onboarding, five ways in. The same flow runs for five kinds of learner, with the copy changed only on the screens where it matters.

| Category | Promise |
|---|---|
| 1 · Streak | Resolutions fade. Streaks stay. Start yours today. |
| 2 · Investment | The best investment you make in 2027 is you. |
| 3 · This is the year · Jobs | 2027 is the year you make your move. |
| 4 · This is the year · Study abroad | 2027 is the year you go abroad to study. |
| 5 · Fluent state · Level ladder | Get to your fluent state. Climb to your next level in 2027. |

## Live prototypes

- **v2 (current, after feedback, no re-affirm screens):** https://stimuler-onboarding-categories-v2.vercel.app
- **v1 (with the three re-affirm screens):** https://stimuler-onboarding-categories.vercel.app

Use the side panel to switch between the five flows and jump to any screen. Deep links look like `?cat=1..5&step=<key>`, for example `?cat=4&step=13`.

## The flow

1. **Opening:** an animated splash, then calm-rings sign-up.
2. **Story:** an animated four-beat story (Real learners → Out loud → On the go → What to fix) with each category's copy.
3. **Opening statement → ending statement:** this hands off into the questionnaire.
4. **Questionnaire:** the live calm-rings flow with real typing, chip and progress animations, and Sarah's notes, re-worded per category. Study abroad copy carries the IELTS branch, which the flow takes when IELTS is picked as the goal.
5. **First speaking task, plan, promise.**
6. **Christmas paywall:** first paywall → fireplace → 50% offer, with each category's words.

v1 also has three re-affirm screens, placed after About you, after Timeframe and after Summary. The Streak one uses the name the user types and shows a photo picked by gender.

## What is in this repo

```
v2/            the deployed v2 site (static, no build step)
v1/            the deployed v1 site
paywall-src/   Vite + React source of the paywall; its build lives in v1/paywall and v2/paywall
```

Each site folder contains:

- `index.html`: the phone shell and side panel (flow tabs and jump chips).
- `flows.json`: each category's steps.
- `story/`: the animated story. Category copy is in `story/story-copy.js`.
- `intro/`: the calm-rings onboarding engine, used for splash, sign-up and the whole questionnaire. Category copy and screen overrides are in `intro/cat.js`; routing, the re-affirm screens and the paywall hand-off are in `intro/cat-run.js`.
- `screens/`: the remaining static screens, exported from Paper.
- `paywall/`: the built paywall. `?cat=` sets the copy.

## Run locally

```bash
cd v2 && python3 -m http.server 8000   # then open http://localhost:8000
```

Rebuild the paywall (optional):

```bash
cd paywall-src && npm install && npx vite build --outDir ../v2/paywall --emptyOutDir
```

Photos are from Pexels (free licence, https://www.pexels.com/license/). Designs come from the Paper file "Stimuler onboarding", on the pages "Onboarding by category · copy flow" and "· v2 · no re-affirm screens".
