"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { localize, pickRandom, type Question } from "@/data/questions";
import { OPENTDB_CREDIT } from "@/data/credit";
import { useCountdown } from "@/hooks/useCountdown";
import { LangProvider, initialLang, saveLang, stringsFor, type Lang } from "@/lib/i18n";
import { QuestionCard } from "./QuestionCard";
import { ScoreBoard } from "./ScoreBoard";
import { ResultScreen } from "./ResultScreen";
import { ProgressSteps, type StepResult } from "./ProgressSteps";
import { LanguageSwitch } from "./LanguageSwitch";

type Props = {
  /** All questions to choose from (each in English, most with Arabic too). */
  pool: Question[];
  /** How many questions each game uses. */
  roundSize?: number;
  /** Seconds per question. */
  timeLimit?: number;
  /** How long the "Time's up" answer stays on screen before moving on (ms). */
  timeoutPause?: number;
};

/** Holds the game state and picks which component to show. */
export function Quiz({ pool, roundSize = 5, timeLimit = 15, timeoutPause = 2500 }: Props) {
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

  // Picked after the page loads (not on the server), so every game is random.
  const [round, setRound] = useState<Question[] | null>(null);
  const [game, setGame] = useState(0); // bumps on Play again so the timer restarts
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [removed, setRemoved] = useState<number[]>([]);
  const [fiftyAvailable, setFiftyAvailable] = useState(true);
  const [results, setResults] = useState<StepResult[]>(() => Array(total).fill(null));

  useEffect(() => {
    setRound(pickRandom(pool, total));
  }, [pool, total]);

  const score = results.filter((r) => r === "right").length;
  const finished = current >= total;
  const answered = selected != null || timedOut;
  const question = round && !finished ? round[current] : null;

  const record = useCallback(
    (result: StepResult) => setResults((rs) => rs.map((r, i) => (i === current ? result : r))),
    [current]
  );

  // ── Timer ──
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

  // ── Focus: after Next / Play again / 50/50, put focus on the first answer still in play ──
  const sectionRef = useRef<HTMLElement>(null);
  const focusFirstAnswer = () =>
    sectionRef.current?.querySelector<HTMLButtonElement>(".answer:not(:disabled)")?.focus();
  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (current < total) focusFirstAnswer();
  }, [current, total]);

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

  function playAgain() {
    setRound(pickRandom(pool, total));
    setGame((g) => g + 1);
    setCurrent(0);
    setSelected(null);
    setTimedOut(false);
    setRemoved([]);
    setFiftyAvailable(true);
    setResults(Array(total).fill(null));
  }

  // The same questions, shown in the chosen language. Switching mid-game keeps
  // your place, answers and timer: only the words change.
  const shown = round?.map((q) => localize(q, lang)) ?? null;
  const [creditBefore, creditName, creditMid, creditEnd] = t.credit;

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
            <ProgressSteps results={results} current={finished ? -1 : current} />
          </div>
        </header>

        <main ref={sectionRef} className="stage" aria-live="polite">
          {!round || !shown ? (
            <article className="panel panel--loading" aria-busy="true">
              <p className="panel-tab">{t.getReady}</p>
              <p className="loading-text">{t.shuffling}</p>
            </article>
          ) : finished ? (
            <ResultScreen
              score={score}
              total={total}
              questions={shown}
              results={results}
              onPlayAgain={playAgain}
            />
          ) : (
            <QuestionCard
              key={`${current}-${round[current].text}`}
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
          {creditBefore}{" "}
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
