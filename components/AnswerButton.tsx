export type AnswerState = "idle" | "correct" | "wrong" | "locked";

const MARKS: Partial<Record<AnswerState, string>> = { correct: "✓", wrong: "✗" };
const SPOKEN: Partial<Record<AnswerState, string>> = {
  correct: " (correct answer)",
  wrong: " (your answer, wrong)",
};

type Props = {
  label: string;
  /** Letter badge shown at the start, e.g. "A". Also the keyboard shortcut. */
  letter: string;
  /**
   * idle    – can be tapped
   * correct – the right answer, revealed after a tap
   * wrong   – the answer you picked, and it was wrong
   * locked  – any other answer once the question is answered
   */
  state?: AnswerState;
  onSelect?: () => void;
};

/** One tappable answer: a chunky pill with a letter badge. */
export function AnswerButton({ label, letter, state = "idle", onSelect }: Props) {
  const answered = state !== "idle";
  return (
    <button
      type="button"
      className={`answer answer--${state}`}
      disabled={answered}
      onClick={answered ? undefined : onSelect}
      aria-keyshortcuts={letter}
    >
      <span className="answer-badge" aria-hidden="true">
        {MARKS[state] ?? letter}
      </span>
      <span className="answer-label">{label}</span>
      {SPOKEN[state] && <span className="visually-hidden">{SPOKEN[state]}</span>}
    </button>
  );
}
