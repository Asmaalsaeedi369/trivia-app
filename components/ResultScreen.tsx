import { useEffect, useRef } from "react";
import type { Question } from "@/data/questions";
import { useI18n } from "@/lib/i18n";
import type { StepResult } from "./ProgressSteps";

const BADGES = { perfect: "🏆", good: "🥈", ok: "🔬", zero: "🌱" } as const;
const MARKS = { right: "✓", wrong: "✗", timeout: "⏱" } as const;

function verdict(score: number, total: number): keyof typeof BADGES {
  if (score === total) return "perfect";
  if (score >= total * 0.6) return "good";
  if (score > 0) return "ok";
  return "zero";
}

type Props = {
  score: number;
  total: number;
  /** Already in the chosen language. */
  questions: Question[];
  results: StepResult[];
  onPlayAgain: () => void;
};

/** The end-of-quiz panel: score ring, verdict, per-question recap and Play again. */
export function ResultScreen({ score, total, questions, results, onPlayAgain }: Props) {
  const { t } = useI18n();
  const playRef = useRef<HTMLButtonElement>(null);
  useEffect(() => playRef.current?.focus(), []);

  const kind = verdict(score, total);
  const [title, note] = t.verdicts[kind];
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const filled = total ? (score / total) * circumference : 0;

  return (
    <article className="panel result">
      <p className="panel-tab">{t.quizComplete}</p>

      <div className="ring" role="img" aria-label={t.finalSpoken(score, total)}>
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
        <span className="ring-value" aria-hidden="true" dir="ltr">
          {score}
          <small>/{total}</small>
        </span>
      </div>

      <p className="result-badge" aria-hidden="true">
        {BADGES[kind]}
      </p>
      <h2 className="result-title">{title}</h2>
      <p className="result-note">{note}</p>

      <ul className="recap">
        {questions.map((q, i) => {
          const r = results[i] ?? "wrong";
          return (
            <li key={i} className={`recap-item recap-item--${r}`}>
              <span className="recap-mark" aria-hidden="true">
                {MARKS[r]}
              </span>
              <span className="recap-text">
                {q.text}
                <span className="recap-answer">
                  {t.answerLabel} {q.answers[q.correct]}
                </span>
              </span>
              <span className="visually-hidden">{t.recapSpoken[r]}</span>
            </li>
          );
        })}
      </ul>

      <button ref={playRef} type="button" className="btn btn--primary" onClick={onPlayAgain}>
        <span aria-hidden="true">↻</span> {t.playAgain}
      </button>
    </article>
  );
}
