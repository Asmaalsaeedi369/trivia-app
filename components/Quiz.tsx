"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { localize, pickRandom, type Question } from "@/data/questions";
import { fetchLiveRound, LiveQuestionsError, questionKey, type LiveErrorKind } from "@/data/live";
import { OPENTDB_CREDIT } from "@/data/credit";
import { useCountdown } from "@/hooks/useCountdown";
import { LangProvider, initialLang, saveLang, stringsFor, type Lang } from "@/lib/i18n";
import { QuestionCard } from "./QuestionCard";
import { ScoreBoard } from "./ScoreBoard";
import { ResultScreen } from "./ResultScreen";
import { ProgressSteps, type StepResult } from "./ProgressSteps";
import { LanguageSwitch } from "./LanguageSwitch";
import { LoadingPanel } from "./LoadingPanel";
import { ErrorPanel } from "./ErrorPanel";

type Props = {
  /** The saved questions: the backup if the live call fails, and the Arabic translations. */
  pool: Question[];
  /** English text of questions never to show (wrong or disputed answers). */
  blocked?: string[];
  /** How many questions each game uses. */
  roundSize?: number;
  /** Seconds per question. */
  timeLimit?: number;
  /** How long the "Time's up" answer stays on screen before moving on (ms). */
  timeoutPause?: number;
};

/** Where the current round came from, or what's happening instead. */
type Status =
  | { kind: "loading" }
  | { kind: "error"; reason: LiveErrorKind }
  | { kind: "ready"; source: "live" | "saved" };

/** Holds the game state and picks which component to show. */
export function Quiz({ pool, blocked = [], roundSize = 5, timeLimit = 15, timeoutPause = 2500 }: Props) {
  const total = Math.min(roundSize, pool.length);

  // ── Language: English by default; ?lang=ar or the last choice on this device wins ──
  const [lang, setLang] = useState<Lang>("en");
  useEffect(() => {
    setLang(initialLang());
  }, []);
  function changeLang(next: Lang) {
    setLang(next);
    saveLang(next);
  }
  const t = stringsFor(lang);

  // ── Game state ──
  const [status, setStatus] = useState<Status>({ kind: "loading" });
  const [request, setRequest] = useState(0); // bump to ask Open Trivia DB for a new round
  const [round, setRound] = useState<Question[] | null>(null);
  const [game, setGame] = useState(0); // bumps for every new round so the timer restarts
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [removed, setRemoved] = useState<number[]>([]);
  const [fiftyAvailable, setFiftyAvailable] = useState(true);
  const [results, setResults] = useState<StepResult[]>(() => Array(total).fill(null));

  const resetPlay = useCallback(() => {
    setCurrent(0);
    setSelected(null);
    setTimedOut(false);
    setRemoved([]);
    setFiftyAvailable(true);
    setResults(Array(total).fill(null));
  }, [total]);

  const startRound = useCallback(
    (questions: Question[], source: "live" | "saved") => {
      setRound(questions);
      setGame((g) => g + 1);
      resetPlay();
      setStatus({ kind: "ready", source });
    },
    [resetPlay]
  );

  // ── Live questions: a new call to Open Trivia DB at the start of every game ──
  const known = useMemo(() => new Map(pool.map((q) => [questionKey(q.text), q])), [pool]);
  const blockedKeys = useMemo(() => new Set(blocked.map(questionKey)), [blocked]);

  useEffect(() => {
    const controller = new AbortController();
    // Start on the next tick, so React's double start in development sends one call, not two.
    const id = window.setTimeout(() => {
      fetchLiveRound({ count: total, known, blocked: blockedKeys, signal: controller.signal })
        .then((questions) => startRound(questions, "live"))
        .catch((err) => {
          if (controller.signal.aborted) return;
          setStatus({ kind: "error", reason: err instanceof LiveQuestionsError ? err.kind : "network" });
        });
    }, 0);
    return () => {
      window.clearTimeout(id);
      controller.abort();
    };
  }, [request, total, known, blockedKeys, startRound]);

  function fetchNewRound() {
    resetPlay();
    setStatus({ kind: "loading" });
    setRequest((r) => r + 1);
  }

  function playSaved() {
    startRound(pickRandom(pool, total), "saved");
  }

  const ready = status.kind === "ready" && round != null;
  const score = results.filter((r) => r === "right").length;
  const finished = ready && current >= total;
  const answered = selected != null || timedOut;
  const question = ready && !finished ? round[current] : null;

  const record = useCallback(
    (result: StepResult) => setResults((rs) => rs.map((r, i) => (i === current ? result : r))),
    [current]
  );

  // ── Timer (only runs while a question is on screen) ──
  const msLeft = useCountdown(timeLimit, question != null && !answered, `${game}-${current}`, () => {
    if (selected != null) return; // answered in the same instant
    setTimedOut(true);
    record("timeout");
  });

  const next = useCallback(() => {
    setCurrent((c) => c + 1);
    setSelected(null);
    setTimedOut(false);
    setRemoved([]);
  }, []);

  // When time runs out, show the right answer briefly, then move on.
  useEffect(() => {
    if (!timedOut) return;
    const id = window.setTimeout(next, timeoutPause);
    return () => window.clearTimeout(id);
  }, [timedOut, next, timeoutPause]);

  // ── Focus: when a question appears (new round, Next, 50/50), put focus on the first answer in play ──
  const sectionRef = useRef<HTMLElement>(null);
  const focusFirstAnswer = () =>
    sectionRef.current?.querySelector<HTMLButtonElement>(".answer:not(:disabled)")?.focus();
  const isFirstQuestion = useRef(true);
  const questionOnScreen = question != null;
  useEffect(() => {
    if (!questionOnScreen) return;
    // Leave the very first question alone, so the page doesn't jump on load.
    if (isFirstQuestion.current) {
      isFirstQuestion.current = false;
      return;
    }
    focusFirstAnswer();
  }, [current, game, questionOnScreen]);

  // ── Actions ──
  const answer = useCallback(
    (index: number) => {
      if (!question || answered || removed.includes(index)) return; // one tap per question
      setSelected(index);
      record(index === question.correct ? "right" : "wrong");
    },
    [question, answered, removed, record]
  );

  function applyFifty() {
    if (!question || !fiftyAvailable || answered) return;
    const wrong = question.answers.map((_, i) => i).filter((i) => i !== question.correct);
    setRemoved(pickRandom(wrong, 2));
    setFiftyAvailable(false);
    // Focus moves after React re-renders the removed buttons as disabled.
    requestAnimationFrame(focusFirstAnswer);
  }

  // The same questions, shown in the chosen language. Switching mid-game keeps
  // your place, answers and timer: only the words change.
  const shown = round?.map((q) => localize(q, lang)) ?? null;
  const [creditName, creditMid, creditEnd] = t.credit;
  const creditFrom = t.creditFrom[status.kind === "ready" ? status.source : "none"];

  return (
    <LangProvider lang={lang}>
      <div className="page" lang={lang} dir={t.dir}>
        {/* Outside the hero so it floats above everything while scrolling */}
        <ScoreBoard score={score} total={total} />

        <header className="hero">
          <div className="hero-inner">
            <div className="hero-top">
              <span className="brand" aria-hidden="true">
                <span className="brand-mark">?</span>
              </span>
              <LanguageSwitch onChange={changeLang} />
            </div>
            <p className="category-pill">
              <span aria-hidden="true">🔬</span> {t.category}
            </p>
            <h1 className="hero-title">{t.title}</h1>
            <p className="hero-sub">{t.subtitle(total, timeLimit)}</p>
            <ProgressSteps results={results} current={question ? current : -1} />
          </div>
        </header>

        <main ref={sectionRef} className="stage" aria-live="polite">
          {status.kind === "loading" ? (
            <LoadingPanel />
          ) : status.kind === "error" ? (
            <ErrorPanel reason={status.reason} onRetry={fetchNewRound} onPlaySaved={playSaved} />
          ) : !shown ? null : finished ? (
            <ResultScreen
              score={score}
              total={total}
              questions={shown}
              results={results}
              onPlayAgain={fetchNewRound}
            />
          ) : (
            <QuestionCard
              key={`${game}-${current}`}
              question={shown[current]}
              number={current + 1}
              total={total}
              selected={selected}
              timedOut={timedOut}
              msLeft={msLeft}
              timeLimit={timeLimit}
              removed={removed}
              fiftyAvailable={fiftyAvailable}
              onAnswer={answer}
              onFifty={applyFifty}
              onNext={next}
            />
          )}
        </main>

        <footer className="credit">
          {creditFrom}{" "}
          <a href={OPENTDB_CREDIT.url} target="_blank" rel="noopener noreferrer" lang="en" dir="ltr">
            {creditName}
          </a>
          {creditMid}{" "}
          <a href={OPENTDB_CREDIT.licenseUrl} target="_blank" rel="noopener noreferrer" lang="en" dir="ltr">
            {OPENTDB_CREDIT.license}
          </a>
          {creditEnd}
        </footer>
      </div>
    </LangProvider>
  );
}
