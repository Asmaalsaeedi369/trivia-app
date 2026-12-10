export type Question = {
  text: string;
  answers: string[];
  /** Index of the right answer in `answers`. */
  correct: number;
  /** Emoji shown on the question's picture tile. */
  icon: string;
  /** Short topic label shown under the picture tile. */
  topic: string;
  /** A fun fact revealed after answering (our own questions have one). */
  fact?: string;
};

// Science & Nature question pool. Each game picks 5 of these at random.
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
  {
    text: "Which planet is known as the Red Planet?",
    answers: ["Venus", "Mars", "Mercury", "Jupiter"],
    correct: 1,
    icon: "🚀",
    topic: "Space",
    fact: "Mars looks red because its surface is rich in iron oxide — rust.",
  },
  {
    text: "What is the hardest natural substance on Earth?",
    answers: ["Gold", "Iron", "Quartz", "Diamond"],
    correct: 3,
    icon: "💎",
    topic: "Geology",
    fact: "Diamonds are pure carbon atoms locked in a very strong crystal lattice.",
  },
  {
    text: "How many legs does a spider have?",
    answers: ["6", "8", "10", "12"],
    correct: 1,
    icon: "🕷️",
    topic: "Animals",
    fact: "Spiders aren't insects — they're arachnids, like scorpions and ticks.",
  },
  {
    text: "Which force keeps us on the ground?",
    answers: ["Magnetism", "Friction", "Gravity", "Inertia"],
    correct: 2,
    icon: "🍎",
    topic: "Physics",
    fact: "On the Moon, gravity is only about one-sixth as strong as on Earth.",
  },
  {
    text: "What is the closest star to Earth?",
    answers: ["Polaris", "Sirius", "Alpha Centauri", "The Sun"],
    correct: 3,
    icon: "☀️",
    topic: "Space",
    fact: "Sunlight takes about 8 minutes to travel from the Sun to Earth.",
  },
];

/** Returns `count` questions picked at random (no repeats). */
export function pickRandom<T>(pool: T[], count: number): T[] {
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}
