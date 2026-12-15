import { useEffect, useRef } from "react";
import { TOPIC_MAX } from "@/lib/ai/types";
import { useI18n } from "@/lib/i18n";

type Props = {
  value: string;
  onChange: (topic: string) => void;
  /** "Quiz me" pressed (or Enter) with a topic typed. */
  onSubmit: (topic: string) => void;
};

/** AI mode's first screen: type any topic, then Quiz me. */
export function TopicPanel({ value, onChange, onSubmit }: Props) {
  const { t } = useI18n();
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => inputRef.current?.focus(), []);
  const ready = value.trim().length > 0;

  return (
    <article className="panel panel--topic">
      <p className="panel-tab">{t.topicTab}</p>
      <form
        className="topic-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (ready) onSubmit(value.trim());
        }}
      >
        <h2 className="topic-title">{t.topicTitle}</h2>
        <label htmlFor="ai-topic" className="topic-field-label">
          {t.topicLabel}
        </label>
        <div className="topic-row">
          <input
            id="ai-topic"
            ref={inputRef}
            className="topic-input"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            maxLength={TOPIC_MAX}
            placeholder={t.topicPlaceholder}
            autoComplete="off"
            enterKeyHint="go"
            dir="auto"
          />
          <button type="submit" className="btn btn--primary topic-go" disabled={!ready}>
            <span aria-hidden="true">✨</span> {t.quizMe}
          </button>
        </div>
        <p className="topic-note">{t.topicNote}</p>
      </form>
    </article>
  );
}
