import { useI18n } from "@/lib/i18n";

type Props = {
  /** Milliseconds left. */
  msLeft: number;
  /** Full time for the question, in seconds. */
  seconds: number;
  /** Seconds left at which the timer turns red. */
  warnAt?: number;
};

/** Countdown pill with a shrinking bar. Turns red in the last few seconds. */
export function Timer({ msLeft, seconds, warnAt = 5 }: Props) {
  const { t } = useI18n();
  const secondsLeft = Math.ceil(msLeft / 1000);
  const percent = Math.max(0, Math.min(100, (msLeft / (seconds * 1000)) * 100));
  const state = secondsLeft === 0 ? "out" : secondsLeft <= warnAt ? "warn" : "ok";

  return (
    <div className={`timer timer--${state}`} role="timer" aria-label={t.secondsSpoken(secondsLeft)}>
      <span className="timer-count" aria-hidden="true">
        <span className="timer-icon">⏱</span>
        {t.secondsShort(secondsLeft)}
      </span>
      <span className="timer-track" aria-hidden="true">
        <span className="timer-fill" style={{ width: `${percent}%` }} />
      </span>
      {/* Spoken once, when it gets close — not every second. */}
      <span className="visually-hidden" aria-live="assertive">
        {secondsLeft === warnAt ? t.warnSpoken(warnAt) : ""}
      </span>
    </div>
  );
}
