// Level 1 — WHAT: one screen, 5 Science & Nature questions, 4 answer buttons each.

const questions = [
  {
    text: "What gas do plants absorb from the air to make food?",
    answers: ["Oxygen", "Carbon dioxide", "Nitrogen", "Helium"],
    correct: 1,
  },
  {
    text: "What is the largest planet in our solar system?",
    answers: ["Saturn", "Earth", "Jupiter", "Neptune"],
    correct: 2,
  },
  {
    text: "How many bones are in the adult human body?",
    answers: ["106", "206", "306", "406"],
    correct: 1,
  },
  {
    text: "Which animal is the largest mammal on Earth?",
    answers: ["Blue whale", "African elephant", "Giraffe", "Orca"],
    correct: 0,
  },
  {
    text: "What is H₂O more commonly known as?",
    answers: ["Salt", "Hydrogen peroxide", "Ammonia", "Water"],
    correct: 3,
  },
];

const screen = document.getElementById("screen");
let current = 0;

function show() {
  if (current >= questions.length) {
    screen.innerHTML = `<div class="card"><h2 class="question">That's all 5 questions!</h2></div>`;
    return;
  }
  const q = questions[current];
  screen.innerHTML = `
    <div class="card">
      <p class="progress">Question ${current + 1} of ${questions.length}</p>
      <h2 class="question">${q.text}</h2>
      <div class="answers">
        ${q.answers.map((a, i) => `<button class="answer" data-index="${i}">${a}</button>`).join("")}
      </div>
    </div>`;
  screen.querySelectorAll(".answer").forEach((btn) =>
    btn.addEventListener("click", () => {
      current += 1;
      show();
    })
  );
}

show();
