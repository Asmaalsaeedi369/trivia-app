import { el } from "./el.js";

function message(score, total) {
  if (score === total) return "Perfect score — you're a natural scientist!";
  if (score >= total * 0.6) return "Nice work! You know your science.";
  if (score > 0) return "Good try — play again to beat your score.";
  return "Tough round! Give it another go.";
}

/**
 * The end-of-quiz card: final score and a Play again button.
 * @param {{ score: number, total: number, onPlayAgain: () => void }} props
 */
export function ResultScreen({ score, total, onPlayAgain }) {
  return el(
    "div",
    { className: "card result" },
    el("p", { className: "progress" }, "Quiz complete"),
    el("h2", { className: "question" }, "Your final score"),
    el("p", { className: "result-score" }, `${score} / ${total}`),
    el("p", { className: "result-message" }, message(score, total)),
    el("button", { className: "primary", type: "button", onClick: onPlayAgain }, "Play again")
  );
}
