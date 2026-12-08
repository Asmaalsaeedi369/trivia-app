import { el } from "./el.js";

/**
 * One tappable answer.
 * @param {{ label: string, onSelect: () => void }} props
 */
export function AnswerButton({ label, onSelect }) {
  return el("button", { className: "answer", type: "button", onClick: onSelect }, label);
}
