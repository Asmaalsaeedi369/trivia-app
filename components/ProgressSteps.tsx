import { useI18n } from "@/lib/i18n";

export type StepResult = "right" | "wrong" | "timeout" | null;

type Props = {
  /** One entry per question: right, wrong, timeout, or null if not answered yet. */
  results: StepResult[];
  /** Index of the question being shown, or -1 when the quiz is over. */
  current: number;
};

/** A row of segments, one per question, coloured by how you did. */
export function ProgressSteps({ results, current }: Props) {
  const { t } = useI18n();
  return (
    <ol className="steps" aria-label={t.progressLabel}>
      {results.map((r, i) => (
        <li
          key={i}
          className={`step${r ? ` step--${r}` : ""}${i === current ? " step--current" : ""}`}
          aria-current={i === current ? "step" : undefined}
        >
          <span className="visually-hidden">
            {t.stepSpoken(i + 1, r ?? (i === current ? "now" : "todo"))}
          </span>
        </li>
      ))}
    </ol>
  );
}
