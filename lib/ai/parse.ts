import { AI_QUESTION_COUNT, type RawAiQuestion } from "./types";

/**
 * Reads the model's reply as quiz questions, even when it isn't clean JSON.
 * Never throws: returns exactly 5 usable questions, or null.
 *
 * It copes with: ```json fences, words before or after the JSON, <think>
 * blocks, trailing commas, curly quotes, other field names (answer, options,
 * wrong_answers…), an answer given as a letter or number, "A) " labels on
 * options, and a reply cut off partway (it keeps the complete questions).
 */
export function parseQuizReply(reply: string): RawAiQuestion[] | null {
  try {
    const text = reply
      .replace(/^﻿/, "")
      .replace(/<think>[\s\S]*?<\/think>/gi, "")
      .trim();

    // 1. The whole reply, or the inside of a code fence, as JSON.
    const fenced = [...text.matchAll(/```(?:json|JSON)?\s*([\s\S]*?)```/g)].map((m) => m[1]);
    for (const candidate of [text, ...fenced, ...outerBlocks(text)]) {
      const value = parseLoose(candidate);
      if (value === undefined) continue;
      const questions = pickQuestions(findItems(value));
      if (questions) return questions;
    }

    // 2. Salvage: read each {...} that looks like a question on its own
    //    (works when the list around them is broken or cut off).
    const singles = objectBlocks(text)
      .map(parseLoose)
      .filter((v): v is Record<string, unknown> => isObject(v) && looksLikeQuestion(v));
    return pickQuestions(singles);
  } catch {
    return null;
  }
}

// ── JSON, leniently ──

function parseLoose(candidate: string): unknown {
  const attempts = [
    candidate,
    // Curly quotes the model used instead of straight ones.
    candidate.replace(/[“”„‟]/g, '"'),
  ];
  for (const a of attempts) {
    for (const s of [a, repair(a)]) {
      try {
        return JSON.parse(s);
      } catch {
        // try the next fix
      }
    }
  }
  return undefined;
}

/** Fixes small mistakes: trailing commas, // comments, missing commas between objects. */
function repair(s: string): string {
  return s
    .replace(/^\s*\/\/.*$/gm, "")
    .replace(/,\s*([}\]])/g, "$1")
    .replace(/}\s*{/g, "},{");
}

/** The first [...] or {...} spanning the most text (JSON with words around it). */
function outerBlocks(text: string): string[] {
  const out: string[] = [];
  for (const open of ["[", "{"]) {
    const start = text.indexOf(open);
    const end = text.lastIndexOf(open === "[" ? "]" : "}");
    if (start !== -1 && end > start) out.push(text.slice(start, end + 1));
  }
  return out;
}

/** Every balanced {...} in the text, at any depth (strings respected). */
function objectBlocks(text: string): string[] {
  const blocks: string[] = [];
  const starts: number[] = [];
  let inString = false;
  let escaped = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (c === "\\") escaped = true;
      else if (c === '"') inString = false;
      continue;
    }
    if (c === '"') inString = true;
    else if (c === "{") starts.push(i);
    else if (c === "}" && starts.length) {
      const start = starts.pop()!;
      blocks.push(text.slice(start, i + 1));
    }
  }
  return blocks;
}

// ── Finding and cleaning the questions ──

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

const QUESTION_KEYS = ["question", "question_text", "questionText", "q", "prompt", "text"];
const RIGHT_KEYS = ["correct_answer", "correctAnswer", "correct", "right_answer", "rightAnswer", "answer"];
const WRONG_KEYS = ["incorrect_answers", "incorrectAnswers", "wrong_answers", "wrongAnswers", "incorrect", "wrong", "distractors"];
const OPTION_KEYS = ["options", "choices", "answers"];

const first = (o: Record<string, unknown>, keys: string[]) => keys.map((k) => o[k]).find((v) => v != null);

function looksLikeQuestion(o: Record<string, unknown>): boolean {
  return first(o, QUESTION_KEYS) != null && (first(o, RIGHT_KEYS) != null || first(o, OPTION_KEYS) != null);
}

/** The list of question objects inside whatever the model sent. */
function findItems(value: unknown, depth = 0): unknown[] {
  if (Array.isArray(value)) return value;
  if (!isObject(value) || depth > 2) return [];
  for (const key of ["results", "questions", "quiz", "items", "data"]) {
    if (Array.isArray(value[key])) return value[key] as unknown[];
  }
  for (const v of Object.values(value)) {
    const found = findItems(v, depth + 1);
    if (found.length) return found;
  }
  return looksLikeQuestion(value) ? [value] : [];
}

/** Text from a value, with "A) " / "B. " style labels taken off. */
function clean(v: unknown, max: number): string {
  if (typeof v !== "string" && typeof v !== "number") return "";
  return String(v)
    .replace(/^\s*(?:\(?[A-Da-d][).:-]|[1-4][).:])\s+/, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

/** One raw object → a checked question, or null. */
function toQuestion(item: unknown): RawAiQuestion | null {
  if (!isObject(item)) return null;
  const question = clean(first(item, QUESTION_KEYS), 300);
  if (question.length < 5) return null;

  let right = "";
  let wrong: string[] = [];
  const rightValue = first(item, RIGHT_KEYS);
  const wrongValue = first(item, WRONG_KEYS);
  const options = first(item, OPTION_KEYS);

  if (Array.isArray(wrongValue)) {
    right = clean(rightValue, 150);
    wrong = wrongValue.map((w) => clean(w, 150));
  } else if (Array.isArray(options)) {
    // { options: [4], answer: "text" | "B" | 1 }
    const opts = options.map((o) => clean(o, 150));
    const raw = typeof rightValue === "string" ? rightValue.trim() : rightValue;
    let index = -1;
    // A number is read as 1–4 (A–D); 0 can only mean the first option.
    if (typeof raw === "number") index = raw === 0 ? 0 : raw - 1;
    else if (typeof raw === "string" && /^[A-Da-d]$/.test(raw)) index = raw.toUpperCase().charCodeAt(0) - 65;
    else if (typeof raw === "string") index = opts.findIndex((o) => same(o, clean(raw, 150)));
    if (index < 0 || index >= opts.length) return null;
    right = opts[index];
    wrong = opts.filter((_, i) => i !== index);
  } else {
    return null;
  }

  if (!right) return null;
  // Three different wrong answers, none the same as the right one.
  const distinct: string[] = [];
  for (const w of wrong) {
    if (w && !same(w, right) && !distinct.some((d) => same(d, w))) distinct.push(w);
  }
  if (distinct.length < 3) return null;
  return { question, correct_answer: right, incorrect_answers: distinct.slice(0, 3) };
}

const same = (a: string, b: string) => a.toLocaleLowerCase() === b.toLocaleLowerCase();

/** Exactly 5 different usable questions, or null. */
function pickQuestions(items: unknown[]): RawAiQuestion[] | null {
  const out: RawAiQuestion[] = [];
  for (const item of items) {
    const q = toQuestion(item);
    if (q && !out.some((o) => same(o.question, q.question))) out.push(q);
    if (out.length === AI_QUESTION_COUNT) return out;
  }
  return null;
}
