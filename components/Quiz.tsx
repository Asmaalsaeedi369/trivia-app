"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Question } from "@/data/questions";
import { QuestionCard } from "./QuestionCard";
import { ScoreBoard } from "./ScoreBoard";
import { ResultScreen } from "./ResultScreen";
import { ProgressSteps, type StepResult } from "./ProgressSteps";

type Props = { category: string; questions: Question[] };

/** Holds the quiz state and picks which component to show. */
export function Quiz({ category, questions }: Props) {
  const total = questions.length;
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [results, setResults] = useState<StepResult[]>(() => Array(total).fill(null));

  const score = results.filter((r) => r === "right").length;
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

  const answer = useCallback(
    (index: number) => {
      if (selected != null) return; // one tap per question
      setSelected(index);
      const result: StepResult = index === questions[current].correct ? "right" : "wrong";
      setResults((rs) => rs.map((r, i) => (i === current ? result : r)));
    },
    [selected, questions, current]
  );

  function next() {
    setCurrent((c) => c + 1);
    setSelected(null);
  }

  function playAgain() {
    setCurrent(0);
    setSelected(null);
    setResults(Array(total).fill(null));
  }

  return (
    <div className="page">
      {/* Outside the hero so it floats above everything while scrolling */}
      <ScoreBoard score={score} total={total} />

      <header className="hero">
        <div className="hero-inner">
          <div className="hero-top">
            <span className="brand" aria-hidden="true">
              <span className="brand-mark">?</span>
            </span>
          </div>
          <p className="category-pill">
            <span aria-hidden="true">🔬</span> {category}
          </p>
          <h1 className="hero-title">Trivia</h1>
          <p className="hero-sub">{total} questions · tap an answer · see how you score</p>
          <ProgressSteps results={results} current={finished ? -1 : current} />
        </div>
      </header>

      <main ref={sectionRef} className="stage" aria-live="polite">
        {finished ? (
          <ResultScreen
            score={score}
            total={total}
            questions={questions}
            results={results}
            onPlayAgain={playAgain}
          />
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
      </main>
    </div>
  );
}
