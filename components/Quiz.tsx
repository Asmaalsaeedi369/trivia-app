"use client";

import { useEffect, useRef, useState } from "react";
import type { Question } from "@/data/questions";
import { QuestionCard } from "./QuestionCard";
import { ScoreBoard } from "./ScoreBoard";
import { ResultScreen } from "./ResultScreen";

type Props = { category: string; questions: Question[] };

/** Holds the quiz state and picks which component to show. */
export function Quiz({ category, questions }: Props) {
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);

  const total = questions.length;
  const finished = current >= total;

  // After "Next" or "Play again", put keyboard focus on the first answer.
  const sectionRef = useRef<HTMLElement>(null);
  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (current < total) sectionRef.current?.querySelector<HTMLButtonElement>(".answer")?.focus();
  }, [current, total]);

  function answer(index: number) {
    if (selected != null) return; // one tap per question
    setSelected(index);
    if (index === questions[current].correct) setScore((s) => s + 1);
  }

  function next() {
    setCurrent((c) => c + 1);
    setSelected(null);
  }

  function playAgain() {
    setCurrent(0);
    setScore(0);
    setSelected(null);
  }

  return (
    <main className="app">
      <header className="app-header">
        <div>
          <p className="category">{category}</p>
          <h1>Trivia</h1>
        </div>
        <ScoreBoard score={score} total={total} />
      </header>

      <section ref={sectionRef} aria-live="polite">
        {finished ? (
          <ResultScreen score={score} total={total} onPlayAgain={playAgain} />
        ) : (
          <QuestionCard
            key={current}
            question={questions[current]}
            number={current + 1}
            total={total}
            selected={selected}
            onAnswer={answer}
            onNext={next}
          />
        )}
      </section>
    </main>
  );
}
