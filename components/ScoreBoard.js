import { el } from "./el.js";

/**
 * Always-visible score badge.
 * @param {{ score: number, total: number }} props
 */
export function ScoreBoard({ score, total }) {
  return el(
    "div",
    { className: "scoreboard", "aria-label": `Score: ${score} out of ${total}` },
    el("span", { className: "scoreboard-label" }, "Score"),
    el("span", { className: "scoreboard-value" }, `${score} / ${total}`)
  );
}
