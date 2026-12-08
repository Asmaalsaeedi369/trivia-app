type Props = { score: number; total: number };

/** Always-visible score badge. */
export function ScoreBoard({ score, total }: Props) {
  return (
    <div className="scoreboard" aria-live="polite" aria-label={`Score: ${score} out of ${total}`}>
      <span className="scoreboard-label">Score</span>
      <span className="scoreboard-value">
        {score} / {total}
      </span>
    </div>
  );
}
