// Level 3 — HOW: answering, right/wrong feedback, live score, results and replay.
import { scienceAndNature as questions } from "./data/questions.js";
import { QuestionCard } from "./components/QuestionCard.js";
import { ScoreBoard } from "./components/ScoreBoard.js";
import { ResultScreen } from "./components/ResultScreen.js";

const screen = document.getElementById("screen");
const scoreSlot = document.getElementById("score");

const state = { current: 0, score: 0, selected: null };

function answer(index) {
  if (state.selected != null) return; // one tap per question
  state.selected = index;
  if (index === questions[state.current].correct) state.score += 1;
  render();
  screen.querySelector(".next")?.focus();
}

function next() {
  state.current += 1;
  state.selected = null;
  render();
  screen.querySelector("button")?.focus();
}

function playAgain() {
  Object.assign(state, { current: 0, score: 0, selected: null });
  render();
  screen.querySelector("button")?.focus();
}

function render() {
  scoreSlot.replaceChildren(ScoreBoard({ score: state.score, total: questions.length }));

  if (state.current >= questions.length) {
    screen.replaceChildren(
      ResultScreen({ score: state.score, total: questions.length, onPlayAgain: playAgain })
    );
    return;
  }

  screen.replaceChildren(
    QuestionCard({
      question: questions[state.current],
      number: state.current + 1,
      total: questions.length,
      selected: state.selected,
      onAnswer: answer,
      onNext: next,
    })
  );
}

render();
