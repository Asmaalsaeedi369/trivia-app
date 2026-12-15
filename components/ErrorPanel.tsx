import { useEffect, useRef } from "react";
import { useI18n } from "@/lib/i18n";

type Props = {
  /** Gold tab text. */
  tab: string;
  title: string;
  /** Why it failed, in friendly words. */
  reason: string;
  /** Optional line on what to do next. */
  hint?: string;
  /** HTTP status code shown in small text (null = no answer came back; leave out to hide). */
  status?: number | null;
  /** Main button: try the same thing again. */
  onRetry: () => void;
  /** Optional second button, e.g. "Play saved questions" or "Change topic". */
  secondary?: { label: string; onClick: () => void };
};

/** Shown when questions couldn't be got: the reason, Try again, another way out, and the status code. */
export function ErrorPanel({ tab, title, reason, hint, status, onRetry, secondary }: Props) {
  const { t } = useI18n();
  const retryRef = useRef<HTMLButtonElement>(null);
  useEffect(() => retryRef.current?.focus(), []);

  return (
    <article className="panel panel--error" role="alert">
      <p className="panel-tab">{tab}</p>
      <p className="error-icon" aria-hidden="true">
        📡
      </p>
      <h2 className="error-title">{title}</h2>
      <p className="error-reason">{reason}</p>
      {hint && <p className="error-backup">{hint}</p>}
      <div className="error-actions">
        <button ref={retryRef} type="button" className="btn btn--primary" onClick={onRetry}>
          <span aria-hidden="true">↻</span> {t.tryAgain}
        </button>
        {secondary && (
          <button type="button" className="btn btn--secondary" onClick={secondary.onClick}>
            {secondary.label}
          </button>
        )}
      </div>
      {status !== undefined && <p className="error-status">{t.statusCode(status)}</p>}
    </article>
  );
}
