import { pickRandom, type Question } from "./questions";
import { parseQuizReply } from "@/lib/ai/parse";
import type { AiErrorKind, AiQuizFailure, AiQuizSuccess, RawAiQuestion } from "@/lib/ai/types";

/**
 * AI mode in the browser: sends the topic to our own server route
 * (/api/ai-quiz), which holds the OpenRouter key, and turns the 5 questions
 * it gets back into game questions.
 */

const KINDS: AiErrorKind[] = ["bad-topic", "not-configured", "key-refused", "no-credit", "busy", "timeout", "unreadable", "ai-service", "network"];

export class AiQuizError extends Error {
  constructor(
    public kind: AiErrorKind,
    /** HTTP status code, or null when the request never got an answer. */
    public status: number | null
  ) {
    super(`AI quiz failed: ${kind} (${status ?? "no status"})`);
  }
}

/**
 * Where the right answer goes on each question (0–3 = A–D): every run of four
 * uses each letter once, in a random order, and the same letter never comes
 * twice in a row.
 */
export function spreadPositions(count: number): number[] {
  const out: number[] = [];
  while (out.length < count) {
    const block = pickRandom([0, 1, 2, 3], 4);
    if (out.length && block[0] === out[out.length - 1]) [block[0], block[1]] = [block[1], block[0]];
    out.push(...block);
  }
  return out.slice(0, count);
}

/** The model's questions → game questions, with the right answers spread out. */
export function arrangeAiQuestions(raw: RawAiQuestion[]): Question[] {
  const positions = spreadPositions(raw.length);
  return raw.map((r, i) => {
    const answers = pickRandom(r.incorrect_answers, 3);
    answers.splice(positions[i], 0, r.correct_answer);
    return {
      text: r.question,
      answers,
      correct: positions[i],
      icon: "✨",
      topic: "AI",
      // Written in the language chosen when the quiz was made; shown as is in both.
      ar: { text: r.question, answers, topic: "ذكاء اصطناعي" },
    };
  });
}

/** Asks our server for a 5-question quiz about the topic. */
export async function fetchAiRound(
  topic: string,
  lang: "en" | "ar",
  signal: AbortSignal
): Promise<{ questions: Question[]; model: string }> {
  const timeout = new AbortController();
  const timer = setTimeout(() => timeout.abort(), 75_000);
  const stop = () => timeout.abort();
  signal.addEventListener("abort", stop);
  try {
    const res = await fetch("/api/ai-quiz", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic, lang }),
      signal: timeout.signal,
    });
    const data = (await res.json().catch(() => null)) as Partial<AiQuizSuccess & AiQuizFailure> | null;
    if (!res.ok) {
      const kind = data?.error && KINDS.includes(data.error) ? data.error : res.status === 504 ? "timeout" : "ai-service";
      throw new AiQuizError(kind, res.status);
    }
    // Check the questions again here, so a bad answer can never crash the game.
    const raw = parseQuizReply(JSON.stringify(data?.questions ?? null));
    if (!raw) throw new AiQuizError("unreadable", 422);
    return { questions: arrangeAiQuestions(raw), model: data?.model ?? "" };
  } catch (err) {
    if (signal.aborted) throw err; // cancelled on purpose
    if (err instanceof AiQuizError) throw err;
    if (timeout.signal.aborted) throw new AiQuizError("timeout", null);
    throw new AiQuizError("network", null);
  } finally {
    clearTimeout(timer);
    signal.removeEventListener("abort", stop);
  }
}
