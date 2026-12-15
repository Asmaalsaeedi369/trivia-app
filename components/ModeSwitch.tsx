import { useI18n } from "@/lib/i18n";

export type Mode = "live" | "ai";

type Props = {
  mode: Mode;
  onChange: (mode: Mode) => void;
};

/** Live questions / AI mode toggle, in the hero. */
export function ModeSwitch({ mode, onChange }: Props) {
  const { t } = useI18n();
  const options: { value: Mode; icon: string; label: string }[] = [
    { value: "live", icon: "🌐", label: t.modeLive },
    { value: "ai", icon: "✨", label: t.modeAi },
  ];
  return (
    <div className="mode-switch" role="group" aria-label={t.modeLabel}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          className={`mode-option${mode === o.value ? " mode-option--on" : ""}`}
          aria-pressed={mode === o.value}
          onClick={() => mode !== o.value && onChange(o.value)}
        >
          <span aria-hidden="true">{o.icon}</span> {o.label}
        </button>
      ))}
    </div>
  );
}
