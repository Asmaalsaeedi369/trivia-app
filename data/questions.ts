/** The words of a question in one language (text and answers missing = not translated yet). */
export type QuestionText = {
  text?: string;
  /** Same order as the English answers. */
  answers?: string[];
  topic?: string;
  fact?: string;
};

export type Question = {
  text: string;
  answers: string[];
  /** Index of the right answer in `answers`. */
  correct: number;
  /** Emoji shown on the question's picture tile. */
  icon: string;
  /** Short label shown under the picture tile (the difficulty). */
  topic: string;
  /** Optional fun fact revealed after answering. */
  fact?: string;
  /** Arabic version. */
  ar?: QuestionText;
  /** Set by localize(): Arabic was chosen but this question has no translation yet. */
  untranslated?: boolean;
};

/** The question in the chosen language (falls back to English). */
export function localize(q: Question, lang: "en" | "ar"): Question {
  if (lang !== "ar" || !q.ar) return q;
  const translated = Boolean(q.ar.text && q.ar.answers?.length === q.answers.length);
  return {
    ...q,
    text: translated ? q.ar.text! : q.text,
    answers: translated ? q.ar.answers! : q.answers,
    topic: q.ar.topic ?? q.topic,
    fact: translated ? (q.ar.fact ?? q.fact) : q.fact,
    untranslated: !translated,
  };
}

/** Returns `count` items picked at random (no repeats). */
export function pickRandom<T>(pool: T[], count: number): T[] {
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}
