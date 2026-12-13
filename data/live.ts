import { pickRandom, type Question } from "./questions";

/**
 * Gets a fresh round of questions from the Open Trivia DB API (opentdb.com),
 * straight from the player's browser, at the start of every game.
 *
 * Questions that are also in our saved file come back with their Arabic
 * translation; new ones the file doesn't have yet are English only.
 * A session token stops the server repeating questions to this device until
 * it has sent them all.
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

/** GETs JSON with a time limit, turning every failure into a LiveQuestionsError. */
async function getJson<T>(url: string, signal: AbortSignal, timeoutMs: number): Promise<T> {
  const timeout = new AbortController();
  const timer = setTimeout(() => timeout.abort(), timeoutMs);
  const stop = () => timeout.abort();
  signal.addEventListener("abort", stop);
  try {
    const res = await fetch(url, { signal: timeout.signal, cache: "no-store" });
    if (res.status === 429) throw new LiveQuestionsError("busy");
    if (!res.ok) throw new LiveQuestionsError("server");
    return (await res.json()) as T;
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
}

// ── Session token: the server never sends the same question twice to one token ──
// Kept on the device so it lasts across visits. It expires after 6 hours unused.
const TOKEN_URL = "https://opentdb.com/api_token.php";
const TOKEN_KEY = "trivia-opentdb-token";

function readToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}
function storeToken(token: string | null) {
  try {
    if (token) window.localStorage.setItem(TOKEN_KEY, token);
    else window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Storage blocked: the token just lasts for this visit.
  }
}
let memoryToken: string | null = null;

/** The device's token, or a new one. Null if the server won't give one (play on without). */
async function getToken(signal: AbortSignal): Promise<string | null> {
  const existing = memoryToken ?? readToken();
  if (existing) return (memoryToken = existing);
  try {
    const res = await getJson<{ response_code: number; token?: string }>(`${TOKEN_URL}?command=request`, signal, 5000);
    if (res.response_code !== 0 || !res.token) return null;
    storeToken((memoryToken = res.token));
    return res.token;
  } catch (err) {
    if (signal.aborted) throw err;
    return null; // no token: questions can repeat, but the game still works
  }
}

/** Every question was used: start the token over. Returns it, or null if that failed. */
async function resetToken(token: string, signal: AbortSignal): Promise<string | null> {
  try {
    const res = await getJson<{ response_code: number }>(
      `${TOKEN_URL}?command=reset&token=${encodeURIComponent(token)}`,
      signal,
      5000
    );
    if (res.response_code === 0) return token;
  } catch (err) {
    if (signal.aborted) throw err;
  }
  forgetToken();
  return null;
}

function forgetToken() {
  memoryToken = null;
  storeToken(null);
}

export async function fetchLiveRound({ count, known, blocked, signal, timeoutMs = 8000 }: Options): Promise<Question[]> {
  if (typeof navigator !== "undefined" && navigator.onLine === false) throw new LiveQuestionsError("offline");

  let token = await getToken(signal);

  const askOnce = async () => {
    // Wait out the server's 5-second limit (e.g. Try again pressed quickly).
    await wait(lastCallAt + MIN_GAP_MS - Date.now(), signal);
    lastCallAt = Date.now();
    // Ask for a few extra, in case some are blocked.
    const url =
      `${OPENTDB_API}?amount=${count + 5}&category=${SCIENCE_AND_NATURE}&type=multiple&encode=url3986` +
      (token ? `&token=${encodeURIComponent(token)}` : "");
    return getJson<ApiResponse>(url, signal, timeoutMs);
  };

  // Other tabs or people on the same network share the 5-second limit, so
  // "too many calls" is retried twice (after the wait) before it's shown.
  const askForQuestions = async () => {
    for (let attempt = 1; ; attempt++) {
      try {
        const data = await askOnce();
        if (data.response_code !== 5 || attempt === 3) return data;
      } catch (err) {
        if (!(err instanceof LiveQuestionsError && err.kind === "busy") || attempt === 3) throw err;
      }
    }
  };

  let data = await askForQuestions();

  // 3 = token unknown or expired: get a new one and ask again.
  if (token && data.response_code === 3) {
    forgetToken();
    token = await getToken(signal);
    data = await askForQuestions();
  }
  // 4 = this token has seen every question (1 = not enough left): start it over.
  else if (token && (data.response_code === 4 || data.response_code === 1)) {
    token = await resetToken(token, signal);
    data = await askForQuestions();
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
