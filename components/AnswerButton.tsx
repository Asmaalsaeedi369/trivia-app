import { useI18n } from "@/lib/i18n";

export type AnswerState = "idle" | "correct" | "wrong" | "locked" | "removed";

const MARKS: Partial<Record<AnswerState, string>> = { correct: "✓", wrong: "✗", removed: "–" };

type Props = {
  label: string;
  /** Letter badge shown at the start, e.g. "A" or "أ". */
  letter: string;
  /** Keyboard shortcut announced to screen readers, e.g. "A 1". */
  shortcut?: string;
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
export function AnswerButton({ label, letter, shortcut, state = "idle", onSelect }: Props) {
  const { t } = useI18n();
  const tappable = state === "idle";
  const spoken = state === "correct" || state === "wrong" || state === "removed" ? t.answerSpoken[state] : null;
  return (
    <button
      type="button"
      className={`answer answer--${state}`}
      disabled={!tappable}
      onClick={tappable ? onSelect : undefined}
      aria-keyshortcuts={tappable ? shortcut : undefined}
    >
      <span className="answer-badge" aria-hidden="true">
        {MARKS[state] ?? letter}
      </span>
      <span className="answer-label" dir="auto">
        {label}
      </span>
      {spoken && <span className="visually-hidden">{spoken}</span>}
    </button>
  );
}
