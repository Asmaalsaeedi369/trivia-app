import { AI_QUESTION_COUNT, TOPIC_MAX, type AiQuizFailure, type AiQuizSuccess, type RawAiQuestion } from "@/lib/ai/types";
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

  try {
    const { text, model } = await askModel(buildMessages(topic, lang), 50_000);
    const questions = readReply(text);
    if (!questions) throw new AiError("unreadable", 422);
    return Response.json({ questions, model } satisfies AiQuizSuccess);
  } catch (err) {
    if (err instanceof AiError) return fail(err);
    console.error("AI quiz route failed", err);
    return fail(new AiError("ai-service", 500));
  }
}

function fail(err: AiError) {
  return Response.json({ error: err.kind, status: err.status } satisfies AiQuizFailure, { status: err.status });
}

/** Clean JSON only, for now. */
function readReply(text: string): RawAiQuestion[] | null {
  try {
    const data = JSON.parse(text) as { results?: RawAiQuestion[] };
    const items = data.results ?? [];
    return items.length >= AI_QUESTION_COUNT ? items.slice(0, AI_QUESTION_COUNT) : null;
  } catch {
    return null;
  }
}
