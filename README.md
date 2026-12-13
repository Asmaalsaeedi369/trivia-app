# Trivia · Science & Nature

A trivia quiz built with **Next.js** (App Router, React, TypeScript).
Every game starts by getting 5 new Science & Nature questions live from the
[Open Trivia DB](https://opentdb.com) API, in English and Arabic, with a saved,
translated set as the backup. You get 15 seconds per question and one 50/50 lifeline per game,
instant right/wrong feedback, an always-visible score, and a final score with
**Play again**.

**▶ Play it live: https://trivia-app-six-delta.vercel.app**

## Screenshots

| English: question | English: correct |
| --- | --- |
| ![A question with the timer running and 50/50 ready](screenshots/latest/1-english-question.png) | ![A correct answer](screenshots/latest/2-english-correct.png) |

| Arabic: after 50/50 | Arabic: wrong answer |
| --- | --- |
| ![Arabic question with two wrong answers removed by 50/50](screenshots/latest/3-arabic-fifty-fifty.png) | ![Arabic wrong answer, with the right one shown](screenshots/latest/4-arabic-wrong.png) |

| Arabic on a phone: results |
| --- |
| <img src="screenshots/latest/5-arabic-phone-results.png" alt="Arabic results screen on a phone: score ring and recap" width="300"> |

## Run it

```powershell
npm install
npm run dev
```

Then open http://localhost:3000.

For a production build: `npm run build`, then `npm start`.

## How to play

- **English or العربية:** use the switch at the top. Arabic turns the whole game
  right-to-left, with Arabic questions, answers, buttons and messages. You can
  switch mid-game without losing your place. The choice is remembered on that
  device, and a link ending in `?lang=ar` opens the game in Arabic:
  https://trivia-app-six-delta.vercel.app/?lang=ar
- **5 new questions every game**, fetched from Open Trivia DB when the game starts
  and on every **Play again**. A loading screen shows while they arrive. If they can't
  be fetched, an error screen says why and offers **Try again** or **Play saved questions**.
- **15-second timer** on each question. It turns red for the last 5 seconds.
  If it runs out, the question counts as wrong, the right answer is shown,
  and the game moves on by itself after a moment.
- **50/50**, once per game: removes two wrong answers from the current question.
- Tap an answer, or press **A–D** / **1–4** (in Arabic the badges read أ ب ج د and
  1–4 works). Press **Enter** for the next question.

## How it was built

| Level | What it added |
| --- | --- |
| 1 · WHAT | One screen showing the 5 questions, each with 4 answer buttons |
| 2 · WHAT'S INSIDE | The screen split into reusable components and a data file |
| 3 · HOW | Right/wrong feedback, live score, final score, Play again |
| 4 · DONE | Full check (mouse, keyboard, phone size) and this README |
| Next.js | The same components rebuilt as React components in a Next.js app |
| Redesign | Playful game-show look in violet, magenta and gold; enhanced components |
| 5 · EXTRA | 10-question pool with 5 random per game, 15-second timer, 50/50 lifeline |
| Open Trivia DB | About 230 saved Open Trivia DB questions mixed into the pool (still local-only) |
| Arabic | English / العربية switch, Arabic questions and interface, right-to-left layout |
| Open Trivia DB only | Hand-written questions removed; every question now comes from Open Trivia DB |
| Live questions | A live API call at the start of every game, with loading, error and Try again screens; the saved set is the backup |

## Where the questions come from

All questions come from **Open Trivia DB**.

**Live, every game.** When a game starts (and on every Play again), the player's browser
calls `https://opentdb.com/api.php?amount=10&category=17&type=multiple` (`data/live.ts`).
It asks for a few extra, then keeps 5:

- **Arabic:** a question that is also in the saved file comes with its saved Arabic
  translation. A question the file doesn't have yet is shown in English, with a short
  note in Arabic mode.
- **Blocked questions:** the ones flagged as wrong or disputed are skipped.
- **No repeats:** the game gets an Open Trivia DB session token and keeps it on the device.
  The server never sends the same question twice to one token, so a player sees all 250
  before any comes back. When they've all been used, the token is reset; if it expired
  (6 hours unused), the game gets a new one. If no token can be had, the game plays on
  without one.
- **Rate limit:** Open Trivia DB allows one call every 5 seconds from each address, so a
  quick Try again waits for that before calling. Other tabs or people on the same network
  share that limit, so a "too many calls" answer is retried twice before the busy screen
  shows.
- **Errors:** no connection, no answer within 8 seconds, server busy, or a bad answer
  each show the error screen with their own message, plus **Try again** and
  **Play saved questions**.

The call is made from each player's browser, not from the server, so every player gets
their own 5-second allowance.

**The saved backup.** It is made in four steps:

1. **Fetch:** the Trivia Translator session downloaded every multiple-choice question in
   Open Trivia DB's Science & Nature category (250).
2. **Translate:** it translated each question and its 4 answers into Arabic and flagged
   the ones that don't work (disputed or wrong answers, wordplay).
3. **Save:** the result is `data/opentdb-science-ar.json`, English and Arabic side by side.
4. **Use:** `data/opentdb.ts` turns that file into game questions (the tile shows the
   difficulty) and leaves out the 13 flagged ones plus one more with a wrong answer,
   so 236 are in play.

The saved set is played when someone chooses **Play saved questions**, and it supplies
the Arabic for live questions. To refresh it, run steps 1–3 again and replace the file.

**Other notes:**

- All on-screen words for both languages live in `lib/i18n.tsx`. Arabic uses the
  Baloo Bhaijaan 2 and Cairo fonts, which only download when Arabic is chosen.
- Open Trivia DB questions are licensed [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/);
  the credit is shown under the game.

## Design

- **Colors:** violet → magenta gradient, gold highlights, soft lavender page. Green/red are kept for right/wrong, amber for time-outs.
- **Hero:** gradient band with a curved bottom edge and soft bubbles; the question panel overlaps it.
- **Panels:** white cards with a gold pill tab on the top edge ("Question 2 of 5").
- **Buttons:** chunky, rounded, with a solid bottom edge that presses down on click.
- **Type:** Fredoka for headings, Nunito for text (via `next/font`).
- **Motion:** pop, shake, pulse and slide-in animations, switched off for people who prefer reduced motion.

## Project layout

```
app/
  layout.tsx          page shell (<html>, <body>, title, fonts) and global styles
  page.tsx            the home page: renders <Quiz> with the question pool
  globals.css         all styling
components/
  Quiz.tsx            game state; picks which component to show
  QuestionCard.tsx
  AnswerButton.tsx
  Timer.tsx
  FiftyFiftyButton.tsx
  ScoreBoard.tsx
  ProgressSteps.tsx
  ResultScreen.tsx
  LoadingPanel.tsx
  ErrorPanel.tsx
  LanguageSwitch.tsx
hooks/
  useCountdown.ts     the per-question countdown
data/
  questions.ts        the Question type, localize() and pickRandom()
  live.ts             the live Open Trivia DB call (fetchLiveRound) and its errors
  opentdb.ts          turns the saved Open Trivia DB file into game questions
  opentdb-science-ar.json  250 saved Open Trivia DB questions, English + Arabic
```

## Components and where each is used

| Component | File | What it shows | Used in |
| --- | --- | --- | --- |
| `Quiz` | `components/Quiz.tsx` | Hero header, score and the current panel. Holds the game state: the random round, current question, chosen answer, time-out, 50/50 use, and right/wrong/time-out per question. The only client component | `app/page.tsx` |
| `QuestionCard` | `components/QuestionCard.tsx` | Gold "Question 2 of 5" tab, timer and 50/50 row, a picture tile (emoji + topic), the question, a 2×2 grid of answers, a Correct / Wrong / Time's up banner with a fun fact, and Next. Keyboard: A–D or 1–4 | `Quiz`, for each question |
| `AnswerButton` | `components/AnswerButton.tsx` | One answer with a letter badge (A–D). States: `idle`, `correct` (✓ green, pops), `wrong` (✗ red, shakes), `locked` (faded), `removed` (crossed out by 50/50) | `QuestionCard`, 4 times per question |
| `Timer` | `components/Timer.tsx` | Seconds left and a shrinking bar; red and pulsing for the last 5 seconds | `QuestionCard`, top left |
| `FiftyFiftyButton` | `components/FiftyFiftyButton.tsx` | The 50/50 lifeline: "1 left", then "Used" for the rest of the game | `QuestionCard`, top right |
| `ScoreBoard` | `components/ScoreBoard.tsx` | Star + score pill, e.g. `3 / 5`; the number pops when it changes | `Quiz`, pinned to the top corner so it stays visible while scrolling |
| `ProgressSteps` | `components/ProgressSteps.tsx` | One segment per question: current (white), right (✓ green), wrong (✗ red), time-out (⏱ amber) | `Quiz`, in the hero |
| `ResultScreen` | `components/ResultScreen.tsx` | Animated score ring, badge and verdict, a recap of every question (✓ / ✗ / ⏱) with the right answer, and **Play again** | `Quiz`, after the last question |
| `LoadingPanel` | `components/LoadingPanel.tsx` | Spinner and "Getting new questions from Open Trivia DB…" | `Quiz`, while a live call is running |
| `ErrorPanel` | `components/ErrorPanel.tsx` | Why the questions couldn't be fetched, **Try again**, and **Play saved questions** | `Quiz`, when a live call fails |
| `LanguageSwitch` | `components/LanguageSwitch.tsx` | English / العربية toggle | `Quiz`, in the hero |

| Hook | File | What it does | Used in |
| --- | --- | --- | --- |
| `useCountdown` | `hooks/useCountdown.ts` | Counts down while a question is open, restarts for each new question, calls back when time runs out | `Quiz` |

To make another category, fetch and translate that Open Trivia DB category into a new
file the same way, map it like `data/opentdb.ts` does, change the category number in
`data/live.ts`, and render `<Quiz pool={...} blocked={...} />` on a page. `roundSize` and `timeLimit` are optional props
(defaults 5 and 15).
