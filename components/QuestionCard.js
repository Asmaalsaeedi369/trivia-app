import { el } from "./el.js";
import { AnswerButton } from "./AnswerButton.js";

/**
 * A card showing one question and its answer buttons.
 * @param {{
 *   question: { text: string, answers: string[] },
 *   number: number,
 *   total: number,
 *   onAnswer: (index: number) => void,
 * }} props
 */
export function QuestionCard({ question, number, total, onAnswer }) {
  return el(
    "div",
    { className: "card" },
    el("p", { className: "progress" }, `Question ${number} of ${total}`),
    el("h2", { className: "question" }, question.text),
    el(
      "div",
      { className: "answers" },
      question.answers.map((label, i) => AnswerButton({ label, onSelect: () => onAnswer(i) }))
    )
  );
}
