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
  const secondsLeft = Math.ceil(msLeft / 1000);
  const percent = Math.max(0, Math.min(100, (msLeft / (seconds * 1000)) * 100));
  const state = secondsLeft === 0 ? "out" : secondsLeft <= warnAt ? "warn" : "ok";
  const spoken = `${secondsLeft} second${secondsLeft === 1 ? "" : "s"} left`;

  return (
    <div className={`timer timer--${state}`} role="timer" aria-label={spoken}>
      <span className="timer-count" aria-hidden="true">
        <span className="timer-icon">⏱</span>
        {secondsLeft}s
      </span>
      <span className="timer-track" aria-hidden="true">
        <span className="timer-fill" style={{ width: `${percent}%` }} />
      </span>
      {/* Spoken once, when it gets close — not every second. */}
      <span className="visually-hidden" aria-live="assertive">
        {secondsLeft === warnAt ? `${warnAt} seconds left` : ""}
      </span>
    </div>
  );
}
