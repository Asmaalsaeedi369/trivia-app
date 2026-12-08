export type AnswerState = "idle" | "correct" | "wrong" | "locked" | "removed";

const MARKS: Partial<Record<AnswerState, string>> = { correct: "✓", wrong: "✗", removed: "–" };
const SPOKEN: Partial<Record<AnswerState, string>> = {
  correct: " (correct answer)",
  wrong: " (your answer, wrong)",
  removed: " (removed by 50/50)",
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
   * removed – taken away by the 50/50 lifeline
   */
  state?: AnswerState;
  onSelect?: () => void;
};

/** One tappable answer: a chunky pill with a letter badge. */
export function AnswerButton({ label, letter, state = "idle", onSelect }: Props) {
  const tappable = state === "idle";
  return (
    <button
      type="button"
      className={`answer answer--${state}`}
      disabled={!tappable}
      onClick={tappable ? onSelect : undefined}
      aria-keyshortcuts={tappable ? letter : undefined}
    >
      <span className="answer-badge" aria-hidden="true">
        {MARKS[state] ?? letter}
      </span>
      <span className="answer-label">{label}</span>
      {SPOKEN[state] && <span className="visually-hidden">{SPOKEN[state]}</span>}
    </button>
  );
}
