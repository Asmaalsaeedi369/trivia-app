import { useEffect, useRef } from "react";

function message(score: number, total: number) {
  if (score === total) return "Perfect score — you're a natural scientist!";
  if (score >= total * 0.6) return "Nice work! You know your science.";
  if (score > 0) return "Good try — play again to beat your score.";
  return "Tough round! Give it another go.";
}

type Props = { score: number; total: number; onPlayAgain: () => void };

/** The end-of-quiz card: final score and a Play again button. */
export function ResultScreen({ score, total, onPlayAgain }: Props) {
  const playRef = useRef<HTMLButtonElement>(null);
  useEffect(() => playRef.current?.focus(), []);

  return (
    <div className="card result">
      <p className="progress">Quiz complete</p>
      <h2 className="question">Your final score</h2>
      <p className="result-score">
        {score} / {total}
      </p>
      <p className="result-message">{message(score, total)}</p>
      <button ref={playRef} type="button" className="primary" onClick={onPlayAgain}>
        Play again
      </button>
    </div>
  );
}
