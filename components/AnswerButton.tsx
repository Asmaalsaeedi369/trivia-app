export type AnswerState = "idle" | "correct" | "wrong" | "locked";

const MARKS: Partial<Record<AnswerState, string>> = { correct: "✓", wrong: "✗" };
const SPOKEN: Partial<Record<AnswerState, string>> = {
  correct: " (correct answer)",
  wrong: " (your answer, wrong)",
};

type Props = {
  label: string;
  /**
   * idle    – can be tapped
   * correct – the right answer, revealed after a tap
   * wrong   – the answer you picked, and it was wrong
   * locked  – any other answer once the question is answered
   */
  state?: AnswerState;
  onSelect?: () => void;
};

/** One tappable answer. */
export function AnswerButton({ label, state = "idle", onSelect }: Props) {
  const answered = state !== "idle";
  return (
    <button
      type="button"
      className={`answer answer--${state}`}
      disabled={answered}
      onClick={answered ? undefined : onSelect}
    >
      <span className="answer-mark" aria-hidden="true">
        {MARKS[state] ?? ""}
      </span>
      <span className="answer-label">{label}</span>
      {SPOKEN[state] && <span className="visually-hidden">{SPOKEN[state]}</span>}
    </button>
  );
}
