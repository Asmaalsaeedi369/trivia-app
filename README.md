# Trivia · Science & Nature

A small trivia quiz built with **Next.js** (App Router, React, TypeScript):
5 Science & Nature questions, 4 answers each, instant right/wrong feedback,
an always-visible score, and a final score with **Play again**.

## Run it

```powershell
npm install
npm run dev
```

Then open http://localhost:3000.

For a production build: `npm run build`, then `npm start`.

## How it was built

| Level | What it added |
| --- | --- |
| 1 · WHAT | One screen showing the 5 questions, each with 4 answer buttons |
| 2 · WHAT'S INSIDE | The screen split into reusable components and a data file |
| 3 · HOW | Right/wrong feedback, live score, final score, Play again |
| 4 · DONE | Full check (mouse, keyboard, phone size) and this README |
| Next.js | The same components rebuilt as React components in a Next.js app |

## Project layout

```
app/
  layout.tsx      page shell (<html>, <body>, title) and global styles
  page.tsx        the home page: renders <Quiz> with the Science & Nature questions
  globals.css     all styling
components/
  Quiz.tsx        quiz state; picks which component to show
  QuestionCard.tsx
  AnswerButton.tsx
  ScoreBoard.tsx
  ResultScreen.tsx
data/
  questions.ts    the 5 questions and the Question type
```

## Components and where each is used

| Component | File | What it shows | Used in |
| --- | --- | --- | --- |
| `Quiz` | `components/Quiz.tsx` | Header, score and the current card; holds the state (current question, score, chosen answer). The only client component | `app/page.tsx` |
| `QuestionCard` | `components/QuestionCard.tsx` | Progress ("Question 2 of 5"), the question, its answers, the Correct/Wrong message and the Next button | `Quiz`, for each question |
| `AnswerButton` | `components/AnswerButton.tsx` | One answer. States: `idle`, `correct` (✓ green), `wrong` (✗ red), `locked` (faded) | `QuestionCard`, 4 times per question |
| `ScoreBoard` | `components/ScoreBoard.tsx` | Score badge, e.g. `3 / 5` | `Quiz`, in the header, so it is always visible |
| `ResultScreen` | `components/ResultScreen.tsx` | Final score, a short message and **Play again** | `Quiz`, after the last question |

To make another category, add an array like `scienceAndNature` to
`data/questions.ts` and render `<Quiz category="..." questions={...} />` on a
page. The components stay the same.
