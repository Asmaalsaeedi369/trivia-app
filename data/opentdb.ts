import type { Question } from "./questions";
import saved from "./opentdb-science-ar.json";

/**
 * Science & Nature questions from Open Trivia DB (opentdb.com), CC BY-SA 4.0,
 * with Arabic translations. Downloaded once and stored in
 * opentdb-science-ar.json — the game never calls the API.
 */

type Saved = {
  questions: {
    en: { text: string; answers: string[] };
    ar: { text: string; answers: string[] };
    correct: number;
    difficulty: "easy" | "medium" | "hard";
    translationNote?: string;
  }[];
};

/** Questions left out on purpose (beyond the ones flagged in the file). */
const EXCLUDE = new Set([
  // Wrong answer key: ribosomes make proteins, not DNA.
  "What organelle aids in synthesis of DNA in cells?",
  // Repeats of our own hand-written questions.
  "How many bones are in the human body?",
  "What is the largest planet in the Solar System?",
]);

const LEVEL = {
  easy: ["Easy", "سهل"],
  medium: ["Medium", "متوسط"],
  hard: ["Hard", "صعب"],
} as const;

export const opentdbScience: Question[] = (saved as Saved).questions
  // Flagged entries have disputed/wrong answers or wordplay that doesn't work.
  .filter((q) => !q.translationNote && !EXCLUDE.has(q.en.text))
  .map((q) => ({
    text: q.en.text,
    answers: q.en.answers,
    correct: q.correct,
    icon: "🔬",
    topic: LEVEL[q.difficulty][0],
    ar: { text: q.ar.text, answers: q.ar.answers, topic: LEVEL[q.difficulty][1] },
  }));
