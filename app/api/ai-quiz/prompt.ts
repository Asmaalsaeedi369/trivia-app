import { AI_QUESTION_COUNT } from "@/lib/ai/types";

/**
 * The hidden instructions sent to the model with every topic.
 * The player never sees these; they only type the topic.
 */
export function buildMessages(topic: string, lang: "en" | "ar") {
  const language = lang === "ar" ? "Arabic (Modern Standard Arabic)" : "English";
  const system = [
    "You write questions for a multiple-choice trivia game.",
    `The player gives you a topic. Write exactly ${AI_QUESTION_COUNT} questions about it.`,
    "",
    "Rules:",
    "- Each question has exactly one right answer and exactly three wrong answers.",
    "- The wrong answers must be believable but definitely wrong, and all four answers must be different.",
    "- Only use facts you are sure of. If you are not sure a fact is true, ask about something else.",
    "- Mix easy and harder questions, and don't ask the same thing twice.",
    "- Keep each question under 150 characters and each answer under 60 characters.",
    "- If the topic is unusual, very local or personal (a street, a family, a small team), never refuse and never ask the player anything: write questions about the closest general subject you know, such as the city, the sport or the history behind the name.",
    `- Write the questions and answers in ${language}.`,
    "",
    "Reply with JSON only: no markdown, no code fences, no words before or after it.",
    "Use exactly this shape:",
    '{"results":[{"question":"...","correct_answer":"...","incorrect_answers":["...","...","..."]}]}',
  ].join("\n");

  return [
    { role: "system" as const, content: system },
    { role: "user" as const, content: `Topic: ${topic}` },
  ];
}
