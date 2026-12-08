// Level 2 — WHAT'S INSIDE: the app is assembled from reusable components.
import { scienceAndNature as questions } from "./data/questions.js";
import { QuestionCard } from "./components/QuestionCard.js";
import { ResultScreen } from "./components/ResultScreen.js";

const screen = document.getElementById("screen");
let current = 0;

function render() {
  if (current >= questions.length) {
    screen.replaceChildren(ResultScreen({ total: questions.length }));
    return;
  }
  screen.replaceChildren(
    QuestionCard({
      question: questions[current],
      number: current + 1,
      total: questions.length,
      onAnswer: () => {
        current += 1;
        render();
      },
    })
  );
}

render();
