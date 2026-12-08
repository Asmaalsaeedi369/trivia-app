export type StepResult = "right" | "wrong" | "timeout" | null;

type Props = {
  /** One entry per question: right, wrong, timeout, or null if not answered yet. */
  results: StepResult[];
  /** Index of the question being shown, or -1 when the quiz is over. */
  current: number;
};

const LABEL = { right: "right", wrong: "wrong", timeout: "time ran out" } as const;

/** A row of segments, one per question, coloured by how you did. */
export function ProgressSteps({ results, current }: Props) {
  return (
    <ol className="steps" aria-label="Your answers so far">
      {results.map((r, i) => (
        <li
          key={i}
          className={`step${r ? ` step--${r}` : ""}${i === current ? " step--current" : ""}`}
          aria-current={i === current ? "step" : undefined}
        >
          <span className="visually-hidden">
            Question {i + 1}: {r ? LABEL[r] : i === current ? "now" : "not answered"}
          </span>
        </li>
      ))}
    </ol>
  );
}
