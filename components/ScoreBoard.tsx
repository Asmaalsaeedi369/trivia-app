type Props = { score: number; total: number };

/** Always-visible score pill. The number pops each time it changes. */
export function ScoreBoard({ score, total }: Props) {
  return (
    <div className="scoreboard" aria-live="polite" aria-label={`Score: ${score} out of ${total}`}>
      <span className="scoreboard-icon" aria-hidden="true">
        ★
      </span>
      <span className="scoreboard-text" aria-hidden="true">
        <span className="scoreboard-label">Score</span>
        <span key={score} className="scoreboard-value">
          {score}
          <small> / {total}</small>
        </span>
      </span>
    </div>
  );
}
