import { useEffect, useRef } from "react";
import type { LiveErrorKind } from "@/data/live";
import { useI18n } from "@/lib/i18n";

type Props = {
  /** Why the live call failed. */
  reason: LiveErrorKind;
  /** Ask Open Trivia DB again. */
  onRetry: () => void;
  /** Play now with the saved questions instead. */
  onPlaySaved: () => void;
};

/** Shown when new questions couldn't be fetched: the reason, Try again, and the saved backup. */
export function ErrorPanel({ reason, onRetry, onPlaySaved }: Props) {
  const { t } = useI18n();
  const retryRef = useRef<HTMLButtonElement>(null);
  useEffect(() => retryRef.current?.focus(), []);

  return (
    <article className="panel panel--error" role="alert">
      <p className="panel-tab">{t.errorTab}</p>
      <p className="error-icon" aria-hidden="true">
        📡
      </p>
      <h2 className="error-title">{t.errorTitle}</h2>
      <p className="error-reason">{t.errorReasons[reason]}</p>
      <p className="error-backup">{t.errorBackup}</p>
      <div className="error-actions">
        <button ref={retryRef} type="button" className="btn btn--primary" onClick={onRetry}>
          <span aria-hidden="true">↻</span> {t.tryAgain}
        </button>
        <button type="button" className="btn btn--secondary" onClick={onPlaySaved}>
          {t.playSaved}
        </button>
      </div>
    </article>
  );
}
