import { useEffect, useRef } from "react";
import type { Question } from "@/data/questions";
import { useI18n } from "@/lib/i18n";
import { AnswerButton, type AnswerState } from "./AnswerButton";
import { Timer } from "./Timer";
import { FiftyFiftyButton } from "./FiftyFiftyButton";

/** Keyboard shortcuts work in both languages: A–D or 1–4. */
const KEYS = ["A", "B", "C", "D"];

function answerState(
  index: number,
  selected: number | null,
  answered: boolean,
  correct: number,
  removed: number[]
): AnswerState {
  if (removed.includes(index)) return "removed";
  if (!answered) return "idle";
  if (index === correct) return "correct";
  if (index === selected) return "wrong";
  return "locked";
}

type Props = {
  /** Already in the chosen language. */
  question: Question;
  number: number;
  total: number;
  /** Index the player tapped, or null if not answered yet. */
  selected: number | null;
  /** True when the timer ran out before an answer was picked. */
  timedOut: boolean;
  /** Milliseconds left on this question's timer. */
  msLeft: number;
  /** Full time per question, in seconds. */
  timeLimit: number;
  /** Answer indexes taken away by 50/50. */
  removed: number[];
  /** Whether the 50/50 lifeline is still unused this game. */
  fiftyAvailable: boolean;
  onAnswer: (index: number) => void;
  onFifty: () => void;
  onNext: () => void;
};

/**
 * A panel showing one question: timer and 50/50 lifeline, picture tile,
 * answer buttons and, once answered (or out of time), a Correct/Wrong/Time's up
 * banner (with a fun fact if the question has one) and a Next button.
 * Keyboard: A–D or 1–4 to answer, Enter for Next.
 */
export function QuestionCard({
  question,
  number,
  total,
  selected,
  timedOut,
  msLeft,
  timeLimit,
  removed,
  fiftyAvailable,
  onAnswer,
  onFifty,
  onNext,
}: Props) {
  const { t } = useI18n();
  const answered = selected != null || timedOut;
  const isRight = selected != null && selected === question.correct;
  const isLast = number === total;
  const rightAnswer = question.answers[question.correct];
  const nextRef = useRef<HTMLButtonElement>(null);
  const [tabMain, tabRest] = t.questionOf(number, total);

  // Move keyboard focus to "Next" once the question is over.
  useEffect(() => {
    if (answered) nextRef.current?.focus();
  }, [answered]);

  // Letter / number shortcuts (ignores answers removed by 50/50).
  useEffect(() => {
    if (answered) return;
    function onKey(e: KeyboardEvent) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const key = e.key.toUpperCase();
      let i = KEYS.indexOf(key);
      if (i === -1 && /^[1-4]$/.test(key)) i = Number(key) - 1;
      if (i >= 0 && i < question.answers.length && !removed.includes(i)) {
        e.preventDefault();
        onAnswer(i);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [answered, onAnswer, question.answers.length, removed]);

  const feedback = timedOut
    ? { kind: "timeout", icon: "⏱", title: t.timesUp(rightAnswer) }
    : isRight
      ? { kind: "right", icon: "✓", title: t.correct }
      : { kind: "wrong", icon: "✗", title: t.wrong(rightAnswer) };

  const [hintBefore, hintFrom, hintTo, hintAfter] = t.hint;

  return (
    <article className="panel">
      <p className="panel-tab">
        {tabMain} <span>{tabRest}</span>
      </p>

      <div className="toolbar">
        <Timer msLeft={msLeft} seconds={timeLimit} />
        <FiftyFiftyButton available={fiftyAvailable} disabled={answered} onUse={onFifty} />
      </div>

      <div className="question-head">
        <figure className="topic-tile" aria-hidden="true">
          <span className="topic-icon">{question.icon}</span>
          <figcaption className="topic-label">{question.topic}</figcaption>
        </figure>
        <h2 className="question" dir="auto">
          {question.text}
        </h2>
      </div>

      {question.untranslated && <p className="untranslated-note">{t.untranslated}</p>}

      <div className="answers">
        {question.answers.map((label, i) => (
          <AnswerButton
            key={i}
            label={label}
            letter={t.letters[i]}
            shortcut={`${KEYS[i]} ${i + 1}`}
            state={answerState(i, selected, answered, question.correct, removed)}
            onSelect={() => onAnswer(i)}
          />
        ))}
      </div>

      {answered && (
        <div
          className={`feedback feedback--${feedback.kind === "right" ? "right" : "wrong"}`}
          role="status"
        >
          <span className="feedback-icon" aria-hidden="true">
            {feedback.icon}
          </span>
          <div>
            <p className="feedback-title">{feedback.title}</p>
            {question.fact && (
              <p className="feedback-fact">
                <strong>{t.funFact}</strong> {question.fact}
              </p>
            )}
            {timedOut && <p className="feedback-moving">{t.movingOn}</p>}
          </div>
        </div>
      )}

      {answered && (
        <button ref={nextRef} type="button" className="btn btn--primary next" onClick={onNext}>
          {isLast ? t.seeScore : t.next} <span aria-hidden="true">{t.nextArrow}</span>
        </button>
      )}

      {!answered && (
        <p className="hint">
          {hintBefore} <kbd>{hintFrom}</kbd>–<kbd>{hintTo}</kbd> {hintAfter}
        </p>
      )}
    </article>
  );
}
