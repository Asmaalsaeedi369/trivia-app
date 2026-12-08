import { el } from "./el.js";

/**
 * The end-of-quiz card.
 * @param {{ total: number }} props
 */
export function ResultScreen({ total }) {
  return el(
    "div",
    { className: "card result" },
    el("h2", { className: "question" }, `That's all ${total} questions!`)
  );
}
