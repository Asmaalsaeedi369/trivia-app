"use client";

import { createContext, useContext } from "react";

export type Lang = "en" | "ar";
export const LANGS: Lang[] = ["en", "ar"];

/** All the game's on-screen words, in English and Arabic. */
const en = {
    dir: "ltr",
    category: "Science & Nature",
    title: "Trivia",
    subtitle: (n: number, s: number) => `${n} random questions · ${s} seconds each · one 50/50`,
    languageLabel: "Language",
    scoreLabel: "Score",
    scoreSpoken: (score: number, total: number) => `Score: ${score} out of ${total}`,
    progressLabel: "Your answers so far",
    stepSpoken: (n: number, state: "right" | "wrong" | "timeout" | "now" | "todo") =>
      `Question ${n}: ${{ right: "right", wrong: "wrong", timeout: "time ran out", now: "now", todo: "not answered" }[state]}`,
    questionOf: (n: number, total: number) => [`Question ${n}`, `of ${total}`],
    letters: ["A", "B", "C", "D"],
    answerSpoken: { correct: " (correct answer)", wrong: " (your answer, wrong)", removed: " (removed by 50/50)" },
    secondsShort: (s: number) => `${s}s`,
    secondsSpoken: (s: number) => `${s} second${s === 1 ? "" : "s"} left`,
    warnSpoken: (s: number) => `${s} seconds left`,
    fiftyLeft: "1 left",
    fiftyUsed: "Used",
    fiftySpoken: "50/50: remove two wrong answers (once per game)",
    fiftyUsedSpoken: "50/50 already used this game",
    correct: "Correct!",
    wrong: (answer: string) => `Wrong — it's ${answer}`,
    timesUp: (answer: string) => `Time's up — it's ${answer}`,
    funFact: "Fun fact:",
    movingOn: "Moving on…",
    next: "Next question",
    seeScore: "See your score",
    nextArrow: "→",
    hint: ["Tip: press", "A", "D", "to answer"],
    getReady: "Get ready",
    loadingLive: "Getting new questions from Open Trivia DB…",
    errorTab: "No questions yet",
    errorTitle: "Couldn't get new questions",
    errorReasons: {
      offline: "You seem to be offline. Check your connection and try again.",
      timeout: "Open Trivia DB took too long to answer.",
      busy: "Open Trivia DB is busy right now. Wait a few seconds and try again.",
      network: "The game couldn't reach Open Trivia DB.",
      server: "Open Trivia DB sent an answer the game couldn't use.",
    },
    errorBackup: "Try again, or play now with the questions saved in the game.",
    tryAgain: "Try again",
    playSaved: "Play saved questions",
    untranslated: "This question is new and hasn't been translated yet, so it's shown in English.",
    quizComplete: "Quiz complete",
    finalSpoken: (score: number, total: number) => `Final score: ${score} out of ${total}`,
    verdicts: {
      perfect: ["Perfect score!", "You're a natural scientist."],
      good: ["Nice work!", "You know your science."],
      ok: ["Good try!", "Play again to beat your score."],
      zero: ["Tough round!", "Every scientist starts somewhere."],
    },
    answerLabel: "Answer:",
    recapSpoken: { right: "You got it right", wrong: "You got it wrong", timeout: "Time ran out" },
    playAgain: "Play again",
    creditFrom: { live: "Live questions from", saved: "Saved questions from", none: "Questions from" },
    credit: ["Open Trivia DB", ", licensed", "."],
};

export type Strings = typeof en;

const ar: Strings = {
    dir: "rtl",
    category: "العلوم والطبيعة",
    title: "تريفيا",
    subtitle: (n: number, s: number) => `${n} أسئلة عشوائية · ${s} ثانية لكل سؤال · مساعدة 50/50 واحدة`,
    languageLabel: "اللغة",
    scoreLabel: "النقاط",
    scoreSpoken: (score: number, total: number) => `النقاط: ${score} من ${total}`,
    progressLabel: "إجاباتك حتى الآن",
    stepSpoken: (n: number, state: "right" | "wrong" | "timeout" | "now" | "todo") =>
      `السؤال ${n}: ${{ right: "صحيحة", wrong: "خاطئة", timeout: "انتهى الوقت", now: "الآن", todo: "لم تتم الإجابة" }[state]}`,
    questionOf: (n: number, total: number) => [`السؤال ${n}`, `من ${total}`],
    letters: ["أ", "ب", "ج", "د"],
    answerSpoken: { correct: " (الإجابة الصحيحة)", wrong: " (إجابتك، وهي خاطئة)", removed: " (حُذفت بمساعدة 50/50)" },
    secondsShort: (s: number) => `${s} ث`,
    secondsSpoken: (s: number) => `متبقٍ ${s} ثانية`,
    warnSpoken: (s: number) => `بقيت ${s} ثوانٍ`,
    fiftyLeft: "متبقية 1",
    fiftyUsed: "مستخدمة",
    fiftySpoken: "مساعدة 50/50: تحذف إجابتين خاطئتين (مرة واحدة في كل لعبة)",
    fiftyUsedSpoken: "استُخدمت مساعدة 50/50 في هذه اللعبة",
    correct: "إجابة صحيحة!",
    wrong: (answer: string) => `إجابة خاطئة — الصحيح: ${answer}`,
    timesUp: (answer: string) => `انتهى الوقت — الصحيح: ${answer}`,
    funFact: "معلومة:",
    movingOn: "ننتقل إلى السؤال التالي…",
    next: "السؤال التالي",
    seeScore: "اعرض نتيجتك",
    nextArrow: "←",
    hint: ["تلميح: اضغط", "1", "4", "للإجابة"],
    getReady: "استعد",
    loadingLive: "جارٍ جلب أسئلة جديدة من Open Trivia DB…",
    errorTab: "لا توجد أسئلة بعد",
    errorTitle: "تعذّر جلب أسئلة جديدة",
    errorReasons: {
      offline: "يبدو أنك غير متصل بالإنترنت. تحقّق من الاتصال وحاول مجدداً.",
      timeout: "استغرق Open Trivia DB وقتاً طويلاً للرد.",
      busy: "Open Trivia DB مشغول الآن. انتظر بضع ثوانٍ وحاول مجدداً.",
      network: "تعذّر على اللعبة الوصول إلى Open Trivia DB.",
      server: "أرسل Open Trivia DB رداً لا تستطيع اللعبة استخدامه.",
    },
    errorBackup: "حاول مجدداً، أو العب الآن بالأسئلة المحفوظة في اللعبة.",
    tryAgain: "حاول مجدداً",
    playSaved: "العب بالأسئلة المحفوظة",
    untranslated: "هذا سؤال جديد لم يُترجم بعد، لذا يظهر بالإنجليزية.",
    quizComplete: "انتهت المسابقة",
    finalSpoken: (score: number, total: number) => `نتيجتك النهائية: ${score} من ${total}`,
    verdicts: {
      perfect: ["علامة كاملة!", "أنت عالِم بالفطرة."],
      good: ["أحسنت!", "معلوماتك العلمية ممتازة."],
      ok: ["محاولة جيدة!", "العب مجدداً لتحسين نتيجتك."],
      zero: ["جولة صعبة!", "كل عالِم بدأ من مكانٍ ما."],
    },
    answerLabel: "الإجابة:",
    recapSpoken: { right: "إجابتك صحيحة", wrong: "إجابتك خاطئة", timeout: "انتهى الوقت" },
    playAgain: "العب مجدداً",
    creditFrom: { live: "أسئلة مباشرة من", saved: "أسئلة محفوظة من", none: "الأسئلة من" },
    credit: ["Open Trivia DB", "، بترخيص", "."],
};

const STRINGS: Record<Lang, Strings> = { en, ar };

const LangContext = createContext<{ lang: Lang; t: Strings }>({ lang: "en", t: STRINGS.en });

export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <LangContext.Provider value={{ lang, t: STRINGS[lang] }}>{children}</LangContext.Provider>;
}

/** The words for a language (for the component that owns the language choice). */
export function stringsFor(lang: Lang): Strings {
  return STRINGS[lang];
}

/** Reads ?lang=ar from the address, else the last choice saved on this device. */
export function initialLang(): Lang {
  const fromUrl = new URLSearchParams(window.location.search).get("lang");
  if (fromUrl === "ar" || fromUrl === "en") return fromUrl;
  try {
    const saved = window.localStorage.getItem("trivia-lang");
    if (saved === "ar" || saved === "en") return saved;
  } catch {
    // Storage can be blocked (private mode); fall back to English.
  }
  return "en";
}

export function saveLang(lang: Lang) {
  try {
    window.localStorage.setItem("trivia-lang", lang);
  } catch {
    // Not critical if it can't be saved.
  }
}

/** The current language and its words. */
export function useI18n() {
  return useContext(LangContext);
}
