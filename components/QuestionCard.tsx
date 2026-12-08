import { useEffect, useRef } from "react";
import type { Question } from "@/data/questions";
import { AnswerButton, type AnswerState } from "./AnswerButton";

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
 * A card showing one question, its answer buttons and, once answered,
 * whether you were right plus a button to continue.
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

  return (
    <div className="card">
      <p className="progress">
        Question {number} of {total}
      </p>
      <h2 className="question">{question.text}</h2>

      <div className="answers">
        {question.answers.map((label, i) => (
          <AnswerButton
            key={label}
            label={label}
            state={answerState(i, selected, question.correct)}
            onSelect={() => onAnswer(i)}
          />
        ))}
      </div>

      {answered && (
        <div className={`feedback feedback--${isRight ? "right" : "wrong"}`} role="status">
          <p className="feedback-title">{isRight ? "✓ Correct!" : "✗ Wrong"}</p>
          {!isRight && (
            <p className="feedback-detail">The answer is {question.answers[question.correct]}.</p>
          )}
        </div>
      )}

      {answered && (
        <button ref={nextRef} type="button" className="primary next" onClick={onNext}>
          {isLast ? "See your score" : "Next question"}
        </button>
      )}
    </div>
  );
}
