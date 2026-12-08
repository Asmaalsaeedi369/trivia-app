export type Question = {
  text: string;
  answers: string[];
  /** Index of the right answer in `answers`. */
  correct: number;
  /** Emoji shown on the question's picture tile. */
  icon: string;
  /** Short topic label shown under the picture tile. */
  topic: string;
  /** A fun fact revealed after answering. */
  fact: string;
};

// Dummy questions for the Science & Nature category.
export const scienceAndNature: Question[] = [
  {
    text: "What gas do plants absorb from the air to make food?",
    answers: ["Oxygen", "Carbon dioxide", "Nitrogen", "Helium"],
    correct: 1,
    icon: "🌱",
    topic: "Plants",
    fact: "Plants release oxygen as a by-product of photosynthesis.",
  },
  {
    text: "What is the largest planet in our solar system?",
    answers: ["Saturn", "Earth", "Jupiter", "Neptune"],
    correct: 2,
    icon: "🪐",
    topic: "Space",
    fact: "Jupiter is more than twice as massive as all the other planets combined.",
  },
  {
    text: "How many bones are in the adult human body?",
    answers: ["106", "206", "306", "406"],
    correct: 1,
    icon: "🦴",
    topic: "Human body",
    fact: "Babies are born with around 300 bones; some fuse together as they grow.",
  },
  {
    text: "Which animal is the largest mammal on Earth?",
    answers: ["Blue whale", "African elephant", "Giraffe", "Orca"],
    correct: 0,
    icon: "🐋",
    topic: "Animals",
    fact: "Blue whales can grow to around 30 metres long.",
  },
  {
    text: "What is H₂O more commonly known as?",
    answers: ["Salt", "Hydrogen peroxide", "Ammonia", "Water"],
    correct: 3,
    icon: "💧",
    topic: "Chemistry",
    fact: "About 71% of Earth's surface is covered by water.",
  },
];
