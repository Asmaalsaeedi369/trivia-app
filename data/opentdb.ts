import type { Question } from "./questions";
import { LEVEL } from "./live";
import saved from "./opentdb-science-ar.json";

/**
 * Science & Nature questions from Open Trivia DB (opentdb.com), CC BY-SA 4.0,
 * with Arabic translations, saved in opentdb-science-ar.json by the Trivia
 * Translator. The game gets fresh questions from the API each time; this saved
 * set is the backup and the source of the Arabic translations.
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
]);

// Flagged entries have disputed/wrong answers or wordplay that doesn't work.
const isBlocked = (q: Saved["questions"][number]) => Boolean(q.translationNote) || EXCLUDE.has(q.en.text);

/** English text of every question never to show, even if the API sends it. */
export const opentdbBlocked: string[] = (saved as Saved).questions.filter(isBlocked).map((q) => q.en.text);

export const opentdbScience: Question[] = (saved as Saved).questions
  .filter((q) => !isBlocked(q))
  .map((q) => ({
    text: q.en.text,
    answers: q.en.answers,
    correct: q.correct,
    icon: "🔬",
    topic: LEVEL[q.difficulty][0],
    ar: { text: q.ar.text, answers: q.ar.answers, topic: LEVEL[q.difficulty][1] },
  }));
