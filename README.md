# Trivia · Science & Nature

A small trivia quiz: 5 Science & Nature questions, 4 answers each, instant
right/wrong feedback, an always-visible score, and a final score with
**Play again**. Plain HTML, CSS and JavaScript modules with no dependencies.

## Run it

```powershell
npm start
```

Then open http://localhost:5173. Node.js is the only requirement; the server
(`server.mjs`) has no dependencies.

## How it was built

| Level | What it added |
| --- | --- |
| 1 · WHAT | One screen showing the 5 questions, each with 4 answer buttons |
| 2 · WHAT'S INSIDE | The screen split into reusable components and a data file |
| 3 · HOW | Right/wrong feedback, live score, final score, Play again |
| 4 · DONE | Full check (mouse, keyboard, phone size) and this README |

## Components and where each is used

| Component | File | What it shows | Used in |
| --- | --- | --- | --- |
| `AnswerButton` | `components/AnswerButton.js` | One answer. States: `idle`, `correct` (✓ green), `wrong` (✗ red), `locked` (faded) | `QuestionCard`, 4 times per question |
| `QuestionCard` | `components/QuestionCard.js` | Progress ("Question 2 of 5"), the question, its answers, the Correct/Wrong message and the Next button | `app.js`, for each question |
| `ScoreBoard` | `components/ScoreBoard.js` | Score badge, e.g. `3 / 5` | `app.js`, in the header, re-rendered on every change so it is always visible |
| `ResultScreen` | `components/ResultScreen.js` | Final score, a short message and **Play again** | `app.js`, after the last question |
| `el` (helper) | `components/el.js` | Builds DOM elements safely (text via `textContent`) | Every component above |

The questions live in `data/questions.js`. `app.js` holds the quiz state
(current question, score, chosen answer) and decides which component to render.

To make another category, add an array like `scienceAndNature` to
`data/questions.js` and pass it to `app.js`. The components stay the same.
