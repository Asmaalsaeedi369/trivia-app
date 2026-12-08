import { useEffect, useRef } from "react";
import type { Question } from "@/data/questions";
import type { StepResult } from "./ProgressSteps";

function verdict(score: number, total: number) {
  if (score === total) return { badge: "🏆", title: "Perfect score!", note: "You're a natural scientist." };
  if (score >= total * 0.6) return { badge: "🥈", title: "Nice work!", note: "You know your science." };
  if (score > 0) return { badge: "🔬", title: "Good try!", note: "Play again to beat your score." };
  return { badge: "🌱", title: "Tough round!", note: "Every scientist starts somewhere." };
}

const RECAP = {
  right: { mark: "✓", spoken: "You got it right" },
  wrong: { mark: "✗", spoken: "You got it wrong" },
  timeout: { mark: "⏱", spoken: "Time ran out" },
} as const;

type Props = {
  score: number;
  total: number;
  questions: Question[];
  results: StepResult[];
  onPlayAgain: () => void;
};

/** The end-of-quiz panel: score ring, verdict, per-question recap and Play again. */
export function ResultScreen({ score, total, questions, results, onPlayAgain }: Props) {
  const playRef = useRef<HTMLButtonElement>(null);
  useEffect(() => playRef.current?.focus(), []);

  const { badge, title, note } = verdict(score, total);
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const filled = total ? (score / total) * circumference : 0;

  return (
    <article className="panel result">
      <p className="panel-tab">Quiz complete</p>

      <div className="ring" role="img" aria-label={`Final score: ${score} out of ${total}`}>
        <svg viewBox="0 0 128 128" aria-hidden="true">
          <circle className="ring-track" cx="64" cy="64" r={radius} />
          <circle
            className="ring-fill"
            cx="64"
            cy="64"
            r={radius}
            strokeDasharray={`${filled} ${circumference}`}
          />
        </svg>
        <span className="ring-value" aria-hidden="true">
          {score}
          <small>/{total}</small>
        </span>
      </div>

      <p className="result-badge" aria-hidden="true">
        {badge}
      </p>
      <h2 className="result-title">{title}</h2>
      <p className="result-note">{note}</p>

      <ul className="recap">
        {questions.map((q, i) => {
          const r = results[i] ?? "wrong";
          return (
            <li key={q.text} className={`recap-item recap-item--${r}`}>
              <span className="recap-mark" aria-hidden="true">
                {RECAP[r].mark}
              </span>
              <span className="recap-text">
                {q.text}
                <span className="recap-answer">{q.answers[q.correct]}</span>
              </span>
              <span className="visually-hidden">{RECAP[r].spoken}</span>
            </li>
          );
        })}
      </ul>

      <button ref={playRef} type="button" className="btn btn--primary" onClick={onPlayAgain}>
        <span aria-hidden="true">↻</span> Play again
      </button>
    </article>
  );
}
