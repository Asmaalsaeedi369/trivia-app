/** What the AI mode server route and the browser agree on. No secrets here. */

/** Why AI mode couldn't make a quiz; each has its own friendly message. */
export type AiErrorKind =
  | "bad-topic" // empty or too long (400)
  | "not-configured" // no OpenRouter key on the server (500)
  | "key-refused" // OpenRouter said the key is wrong (401 / 403)
  | "no-credit" // OpenRouter needs credit (402)
  | "busy" // free model busy or daily limit reached (429)
  | "timeout" // the AI took too long (504)
  | "unreadable" // the reply wasn't usable quiz questions (422)
  | "ai-service" // OpenRouter or the model had a problem (5xx)
  | "network"; // the browser couldn't reach our server (no status)

/** One question as the model writes it, the same shape Open Trivia DB uses. */
export type RawAiQuestion = {
  question: string;
  correct_answer: string;
  incorrect_answers: string[];
};

export type AiQuizSuccess = { questions: RawAiQuestion[]; model: string };
export type AiQuizFailure = { error: AiErrorKind; status: number };

/** Longest topic the player can type. */
export const TOPIC_MAX = 80;
/** Questions per AI quiz. */
export const AI_QUESTION_COUNT = 5;
