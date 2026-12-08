import { useEffect, useRef } from "react";
import type { Question } from "@/data/questions";
import { AnswerButton, type AnswerState } from "./AnswerButton";

export const LETTERS = ["A", "B", "C", "D"];

function answerState(index: number, selected: number | null, correct: number): AnswerState {
  if (selected == null) return "idle";
  if (index === correct) return "correct";
  if (index === selected) return "wrong";
  return "locked";
}

type Props = {
  question: Question;
  number: number;
  total: number;
  /** Index the player tapped, or null if not answered yet. */
  selected: number | null;
  onAnswer: (index: number) => void;
  onNext: () => void;
};

/**
 * A panel showing one question with its picture tile and answer buttons;
 * once answered, a Correct/Wrong banner with a fun fact and a Next button.
 * Keyboard: A–D or 1–4 to answer, Enter for Next.
 */
export function QuestionCard({ question, number, total, selected, onAnswer, onNext }: Props) {
  const answered = selected != null;
  const isRight = answered && selected === question.correct;
  const isLast = number === total;
  const nextRef = useRef<HTMLButtonElement>(null);

  // Move keyboard focus to "Next" once the question is answered.
  useEffect(() => {
    if (answered) nextRef.current?.focus();
  }, [answered]);

  // Letter / number shortcuts.
  useEffect(() => {
    if (answered) return;
    function onKey(e: KeyboardEvent) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const key = e.key.toUpperCase();
      let i = LETTERS.indexOf(key);
      if (i === -1 && /^[1-4]$/.test(key)) i = Number(key) - 1;
      if (i >= 0 && i < question.answers.length) {
        e.preventDefault();
        onAnswer(i);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [answered, onAnswer, question.answers.length]);

  return (
    <article className="panel">
      <p className="panel-tab">
        Question {number} <span>of {total}</span>
      </p>

      <div className="question-head">
        <figure className="topic-tile" aria-hidden="true">
          <span className="topic-icon">{question.icon}</span>
          <figcaption className="topic-label">{question.topic}</figcaption>
        </figure>
        <h2 className="question">{question.text}</h2>
      </div>

      <div className="answers">
        {question.answers.map((label, i) => (
          <AnswerButton
            key={label}
            label={label}
            letter={LETTERS[i]}
            state={answerState(i, selected, question.correct)}
            onSelect={() => onAnswer(i)}
          />
        ))}
      </div>

      {answered && (
        <div className={`feedback feedback--${isRight ? "right" : "wrong"}`} role="status">
          <span className="feedback-icon" aria-hidden="true">
            {isRight ? "✓" : "✗"}
          </span>
          <div>
            <p className="feedback-title">
              {isRight ? "Correct!" : `Wrong — it's ${question.answers[question.correct]}`}
            </p>
            <p className="feedback-fact">{question.fact}</p>
          </div>
        </div>
      )}

      {answered && (
        <button ref={nextRef} type="button" className="btn btn--primary next" onClick={onNext}>
          {isLast ? "See your score" : "Next question"} <span aria-hidden="true">→</span>
        </button>
      )}

      {!answered && (
        <p className="hint">
          Tip: press <kbd>A</kbd>–<kbd>D</kbd> to answer
        </p>
      )}
    </article>
  );
}
