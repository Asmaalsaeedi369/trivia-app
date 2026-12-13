import { pickRandom, type Question } from "./questions";

/**
 * Gets a fresh round of questions from the Open Trivia DB API (opentdb.com),
 * straight from the player's browser, at the start of every game.
 *
 * Questions that are also in our saved file come back with their Arabic
 * translation; new ones the file doesn't have yet are English only.
 */

export const OPENTDB_API = "https://opentdb.com/api.php";
/** Open Trivia DB's Science & Nature category. */
export const SCIENCE_AND_NATURE = 17;

export const LEVEL = {
  easy: ["Easy", "سهل"],
  medium: ["Medium", "متوسط"],
  hard: ["Hard", "صعب"],
} as const;

/** Why a live call failed; each has its own message on the error screen. */
export type LiveErrorKind = "offline" | "timeout" | "busy" | "network" | "server";

export class LiveQuestionsError extends Error {
  constructor(public kind: LiveErrorKind) {
    super(`Could not get questions from Open Trivia DB (${kind})`);
  }
}

/** Same text with spacing tidied, so server and saved copies match. */
export function questionKey(text: string): string {
  return text.trim().replace(/\s+/g, " ");
}

type ApiQuestion = {
  type: string;
  difficulty: keyof typeof LEVEL;
  question: string;
  correct_answer: string;
  incorrect_answers: string[];
};
type ApiResponse = { response_code: number; results: ApiQuestion[] };

// Open Trivia DB allows one call every 5 seconds from each address.
const MIN_GAP_MS = 5200;
let lastCallAt = 0;

function wait(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (ms <= 0) return resolve();
    const id = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => {
      clearTimeout(id);
      reject(signal.reason);
    });
  });
}

type Options = {
  /** How many questions the round needs. */
  count: number;
  /** Saved questions by questionKey(), for their Arabic translations. */
  known: Map<string, Question>;
  /** questionKey()s of questions with wrong or disputed answers, never shown. */
  blocked: Set<string>;
  /** Cancels the call (new game started, page closed). */
  signal: AbortSignal;
  /** Give up after this long. */
  timeoutMs?: number;
};

export async function fetchLiveRound({ count, known, blocked, signal, timeoutMs = 8000 }: Options): Promise<Question[]> {
  if (typeof navigator !== "undefined" && navigator.onLine === false) throw new LiveQuestionsError("offline");

  // Wait out the server's 5-second limit (e.g. Try again pressed quickly).
  await wait(lastCallAt + MIN_GAP_MS - Date.now(), signal);

  // Ask for a few extra, in case some are blocked.
  const url = `${OPENTDB_API}?amount=${count + 5}&category=${SCIENCE_AND_NATURE}&type=multiple&encode=url3986`;
  const timeout = new AbortController();
  const timer = setTimeout(() => timeout.abort(), timeoutMs);
  const stop = () => timeout.abort();
  signal.addEventListener("abort", stop);

  let data: ApiResponse;
  try {
    lastCallAt = Date.now();
    const res = await fetch(url, { signal: timeout.signal, cache: "no-store" });
    if (res.status === 429) throw new LiveQuestionsError("busy");
    if (!res.ok) throw new LiveQuestionsError("server");
    data = (await res.json()) as ApiResponse;
  } catch (err) {
    if (signal.aborted) throw err; // cancelled on purpose: not an error to show
    if (err instanceof LiveQuestionsError) throw err;
    if (timeout.signal.aborted) throw new LiveQuestionsError("timeout");
    if (err instanceof SyntaxError) throw new LiveQuestionsError("server");
    throw new LiveQuestionsError(navigator.onLine === false ? "offline" : "network");
  } finally {
    clearTimeout(timer);
    signal.removeEventListener("abort", stop);
  }

  // 0 = OK, 5 = too many calls; anything else is a problem on their side.
  if (data.response_code === 5) throw new LiveQuestionsError("busy");
  if (data.response_code !== 0 || !Array.isArray(data.results)) throw new LiveQuestionsError("server");

  const round: Question[] = [];
  const seen = new Set<string>();
  for (const item of data.results) {
    const q = toQuestion(item, known);
    const key = q && questionKey(q.text);
    if (!q || !key || blocked.has(key) || seen.has(key)) continue;
    seen.add(key);
    round.push(q);
    if (round.length === count) break;
  }
  if (round.length === 0) throw new LiveQuestionsError("server");

  // Rarely, too many were blocked: top up from the saved questions.
  if (round.length < count) {
    const spare = [...known.values()].filter((q) => !seen.has(questionKey(q.text)));
    round.push(...pickRandom(spare, count - round.length));
  }
  return round;
}

function toQuestion(item: ApiQuestion, known: Map<string, Question>): Question | null {
  try {
    const text = decodeURIComponent(item.question);
    const right = decodeURIComponent(item.correct_answer);
    const wrong = item.incorrect_answers.map(decodeURIComponent);
    if (item.type !== "multiple" || wrong.length !== 3) return null;

    // Already in our saved file: use that copy, which has the Arabic.
    const saved = known.get(questionKey(text));
    if (saved && saved.answers[saved.correct] === right) return saved;

    // New to us: English only, answers in a random order.
    const answers = pickRandom([right, ...wrong], 4);
    const level = LEVEL[item.difficulty] ?? LEVEL.medium;
    return {
      text,
      answers,
      correct: answers.indexOf(right),
      icon: "🔬",
      topic: level[0],
      ar: { topic: level[1] },
    };
  } catch {
    return null; // badly encoded item: skip it
  }
}
