import { el } from "./el.js";

const MARKS = { correct: "✓", wrong: "✗" };
const SPOKEN = { correct: " (correct answer)", wrong: " (your answer, wrong)" };

/**
 * One tappable answer.
 * state: "idle"   – can be tapped
 *        "correct"– the right answer, revealed after a tap
 *        "wrong"  – the answer you picked, and it was wrong
 *        "locked" – any other answer once the question is answered
 * @param {{ label: string, state?: "idle"|"correct"|"wrong"|"locked", onSelect?: () => void }} props
 */
export function AnswerButton({ label, state = "idle", onSelect }) {
  const answered = state !== "idle";
  return el(
    "button",
    {
      className: `answer answer--${state}`,
      type: "button",
      disabled: answered,
      onClick: answered ? null : onSelect,
    },
    el("span", { className: "answer-mark", "aria-hidden": "true" }, MARKS[state] || ""),
    el("span", { className: "answer-label" }, label),
    SPOKEN[state] ? el("span", { className: "visually-hidden" }, SPOKEN[state]) : null
  );
}
