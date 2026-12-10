import { useI18n } from "@/lib/i18n";

type Props = { score: number; total: number };

/** Always-visible score pill. The number pops each time it changes. */
export function ScoreBoard({ score, total }: Props) {
  const { t } = useI18n();
  return (
    <div className="scoreboard" aria-live="polite" aria-label={t.scoreSpoken(score, total)}>
      <span className="scoreboard-icon" aria-hidden="true">
        ★
      </span>
      <span className="scoreboard-text" aria-hidden="true">
        <span className="scoreboard-label">{t.scoreLabel}</span>
        <span key={score} className="scoreboard-value" dir="ltr">
          {score}
          <small> / {total}</small>
        </span>
      </span>
    </div>
  );
}
