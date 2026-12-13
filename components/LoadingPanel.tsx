import { useI18n } from "@/lib/i18n";

/** Shown while a new round is being fetched from Open Trivia DB. */
export function LoadingPanel() {
  const { t } = useI18n();
  return (
    <article className="panel panel--loading" aria-busy="true">
      <p className="panel-tab">{t.getReady}</p>
      <span className="spinner" aria-hidden="true" />
      <p className="loading-text" role="status">
        {t.loadingLive}
      </p>
    </article>
  );
}
