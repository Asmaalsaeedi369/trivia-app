type Props = {
  /** Gold tab text, e.g. "Get ready". */
  tab: string;
  /** The main line, e.g. "Writing your questions…". */
  message: string;
  /** Optional smaller line under it. */
  note?: string;
};

/** Shown while questions are on their way (live from Open Trivia DB, or written by AI). */
export function LoadingPanel({ tab, message, note }: Props) {
  return (
    <article className="panel panel--loading" aria-busy="true">
      <p className="panel-tab">{tab}</p>
      <span className="spinner" aria-hidden="true" />
      <p className="loading-text" role="status">
        {message}
      </p>
      {note && (
        <p className="loading-note" dir="auto">
          {note}
        </p>
      )}
    </article>
  );
}
