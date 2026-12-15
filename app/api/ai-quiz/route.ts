import { TOPIC_MAX, type AiQuizFailure, type AiQuizSuccess } from "@/lib/ai/types";
import { parseQuizReply } from "@/lib/ai/parse";
import { buildMessages } from "./prompt";
import { AiError, askModel } from "./openrouter";

// Free models can be slow: allow up to a minute.
export const maxDuration = 60;

/**
 * POST /api/ai-quiz  { topic, lang }
 * → 200 { questions: [5 × { question, correct_answer, incorrect_answers }], model }
 * → error status { error: kind, status }
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { topic?: unknown; lang?: unknown } | null;
  // Tidy the topic: one line, no control characters.
  const topic = typeof body?.topic === "string" ? body.topic.replace(/[\u0000-\u001f\u007f]+/g, " ").trim() : "";
  const lang = body?.lang === "ar" ? "ar" : "en";
  if (!topic || topic.length > TOPIC_MAX) return fail(new AiError("bad-topic", 400));

  const started = Date.now();
  const messages = buildMessages(topic, lang);
  try {
    for (let attempt = 1; ; attempt++) {
      const timeLeft = 55_000 - (Date.now() - started);
      const { text, model } = await askModel(messages, Math.min(50_000, timeLeft));
      const questions = parseQuizReply(text);
      if (questions) return Response.json({ questions, model } satisfies AiQuizSuccess);
      console.warn(`AI quiz reply unreadable (attempt ${attempt}, ${model}):`, text.slice(0, 300));
      // One more try if the first reply couldn't be read and there's time for it.
      if (attempt >= 2 || Date.now() - started > 25_000) throw new AiError("unreadable", 422);
    }
  } catch (err) {
    if (err instanceof AiError) return fail(err);
    console.error("AI quiz route failed", err);
    return fail(new AiError("ai-service", 500));
  }
}

function fail(err: AiError) {
  return Response.json({ error: err.kind, status: err.status } satisfies AiQuizFailure, { status: err.status });
}
