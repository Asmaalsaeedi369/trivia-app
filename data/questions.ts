export type Question = {
  text: string;
  answers: string[];
  /** Index of the right answer in `answers`. */
  correct: number;
};

// Dummy questions for the Science & Nature category.
export const scienceAndNature: Question[] = [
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
