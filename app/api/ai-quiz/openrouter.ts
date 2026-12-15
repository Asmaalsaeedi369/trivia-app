import type { AiErrorKind } from "@/lib/ai/types";

/**
 * Talks to OpenRouter. Server-only: it reads the key from the environment
 * (.env.local on your computer, Environment Variables on Vercel), and the key
 * never reaches the browser.
 */

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
export const DEFAULT_MODEL = "google/gemma-4-31b-it:free";
/** Other free models OpenRouter falls back to, in order, when the main one is busy. */
export const DEFAULT_FALLBACKS = ["nvidia/nemotron-3.5-super-vl:free", "z-ai/glm-5.3:free"];

/** The main model and its fallbacks, from .env.local / Vercel or the defaults. */
function modelList(): string[] {
  const main = process.env.OPENROUTER_MODEL?.trim() || DEFAULT_MODEL;
  const extra = process.env.OPENROUTER_FALLBACK_MODELS;
  const fallbacks = extra != null ? extra.split(",").map((m) => m.trim()).filter(Boolean) : DEFAULT_FALLBACKS;
  return [main, ...fallbacks.filter((m) => m !== main)].slice(0, 3);
}

export class AiError extends Error {
  constructor(
    public kind: AiErrorKind,
    public status: number
  ) {
    super(`AI quiz failed: ${kind} (${status})`);
  }
}

type Message = { role: "system" | "user"; content: string };

/** OpenRouter's HTTP status → our error kind. */
function kindFor(status: number): AiErrorKind {
  if (status === 401 || status === 403) return "key-refused";
  if (status === 402) return "no-credit";
  if (status === 429) return "busy";
  if (status === 408) return "timeout";
  return "ai-service";
}

/** Sends the messages to the model and returns its reply text. */
export async function askModel(messages: Message[], timeoutMs: number): Promise<{ text: string; model: string }> {
  const key = process.env.OPENROUTER_API_KEY?.trim();
  if (!key) throw new AiError("not-configured", 500);
  const models = modelList();

  const timeout = new AbortController();
  const timer = setTimeout(() => timeout.abort(), timeoutMs);
  let res: Response;
  try {
    res = await fetch(OPENROUTER_URL, {
      method: "POST",
      signal: timeout.signal,
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        // Optional OpenRouter app labels.
        "X-Title": "Trivia AI mode",
      },
      body: JSON.stringify({
        // OpenRouter tries these in order, moving on if one is busy or failing.
        models,
        messages,
        temperature: 0.9,
        max_tokens: 4000,
        // Thinking models: think briefly and leave the thinking out of the reply.
        reasoning: { effort: "low", exclude: true },
      }),
    });
  } catch {
    throw timeout.signal.aborted ? new AiError("timeout", 504) : new AiError("ai-service", 502);
  } finally {
    clearTimeout(timer);
  }

  if (!res.ok) throw new AiError(kindFor(res.status), res.status);

  // OpenRouter can also put an error inside a 200 reply.
  const data = (await res.json().catch(() => null)) as {
    model?: string;
    error?: { code?: number };
    choices?: { message?: { content?: string | null } }[];
  } | null;
  if (!data) throw new AiError("ai-service", 502);
  if (data.error) {
    const code = Number(data.error.code) || 502;
    throw new AiError(kindFor(code), code);
  }
  const text = data.choices?.[0]?.message?.content ?? "";
  if (!text.trim()) throw new AiError("unreadable", 422);
  return { text, model: data.model ?? models[0] };
}
