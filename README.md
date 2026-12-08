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
| Redesign | Playful game-show look in violet, magenta and gold; enhanced components (below) |

## Design

- **Colors:** violet → magenta gradient, gold highlights, soft lavender page. Green/red are kept only for right/wrong.
- **Hero:** gradient band with a curved bottom edge and soft bubbles; the question panel overlaps it.
- **Panels:** white cards with a gold pill tab on the top edge ("Question 2 of 5").
- **Buttons:** chunky, rounded, with a solid bottom edge that presses down on click.
- **Type:** Fredoka for headings, Nunito for text (via `next/font`).
- **Motion:** pop, shake and slide-in animations, switched off for people who prefer reduced motion.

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
  ProgressSteps.tsx
  ResultScreen.tsx
data/
  questions.ts    the 5 questions and the Question type
```

## Components and where each is used

| Component | File | What it shows | Used in |
| --- | --- | --- | --- |
| `Quiz` | `components/Quiz.tsx` | Hero header, score and the current panel; holds the state (current question, chosen answer, right/wrong per question). The only client component | `app/page.tsx` |
| `QuestionCard` | `components/QuestionCard.tsx` | Gold "Question 2 of 5" tab, a picture tile (emoji + topic), the question, a 2×2 grid of answers, a Correct/Wrong banner with a fun fact, and Next. Keyboard: A–D or 1–4 to answer | `Quiz`, for each question |
| `AnswerButton` | `components/AnswerButton.tsx` | One answer with a letter badge (A–D). States: `idle`, `correct` (✓ green, pops), `wrong` (✗ red, shakes), `locked` (faded) | `QuestionCard`, 4 times per question |
| `ScoreBoard` | `components/ScoreBoard.tsx` | Star + score pill, e.g. `3 / 5`; the number pops when it changes | `Quiz`, pinned to the top corner so it stays visible while scrolling |
| `ProgressSteps` | `components/ProgressSteps.tsx` | One segment per question: current (white), right (✓ green), wrong (✗ red) | `Quiz`, in the hero |
| `ResultScreen` | `components/ResultScreen.tsx` | Animated score ring, badge and verdict, a recap of every question with the right answer, and **Play again** | `Quiz`, after the last question |

To make another category, add an array like `scienceAndNature` to
`data/questions.ts` and render `<Quiz category="..." questions={...} />` on a
page. The components stay the same.
