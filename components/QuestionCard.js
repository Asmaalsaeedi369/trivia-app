import { el } from "./el.js";
import { AnswerButton } from "./AnswerButton.js";

function answerState(index, selected, correct) {
  if (selected == null) return "idle";
  if (index === correct) return "correct";
  if (index === selected) return "wrong";
  return "locked";
}

/**
 * A card showing one question, its answer buttons and, once answered,
 * whether you were right plus a button to continue.
 * @param {{
 *   question: { text: string, answers: string[], correct: number },
 *   number: number,
 *   total: number,
 *   selected: number | null,       // index the player tapped, or null
 *   onAnswer: (index: number) => void,
 *   onNext: () => void,
 * }} props
 */
export function QuestionCard({ question, number, total, selected, onAnswer, onNext }) {
  const answered = selected != null;
  const isRight = answered && selected === question.correct;
  const isLast = number === total;

  return el(
    "div",
    { className: "card" },
    el("p", { className: "progress" }, `Question ${number} of ${total}`),
    el("h2", { className: "question" }, question.text),
    el(
      "div",
      { className: "answers" },
      question.answers.map((label, i) =>
        AnswerButton({
          label,
          state: answerState(i, selected, question.correct),
          onSelect: () => onAnswer(i),
        })
      )
    ),
    answered &&
      el(
        "div",
        { className: `feedback feedback--${isRight ? "right" : "wrong"}`, role: "status" },
        el("p", { className: "feedback-title" }, isRight ? "✓ Correct!" : "✗ Wrong"),
        !isRight &&
          el("p", { className: "feedback-detail" }, `The answer is ${question.answers[question.correct]}.`)
      ),
    answered &&
      el(
        "button",
        { className: "primary next", type: "button", onClick: onNext },
        isLast ? "See your score" : "Next question"
      )
  );
}
