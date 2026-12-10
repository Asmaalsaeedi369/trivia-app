import { useI18n } from "@/lib/i18n";

type Props = {
  /** False once it has been used this game. */
  available: boolean;
  /** True while it can't be pressed right now (e.g. question already answered). */
  disabled?: boolean;
  onUse: () => void;
};

/** The 50/50 lifeline: removes two wrong answers, once per game. */
export function FiftyFiftyButton({ available, disabled = false, onUse }: Props) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      className={`lifeline${available ? "" : " lifeline--used"}`}
      disabled={!available || disabled}
      onClick={onUse}
      aria-label={available ? t.fiftySpoken : t.fiftyUsedSpoken}
    >
      <span className="lifeline-icon" aria-hidden="true">
        ½
      </span>
      <span className="lifeline-text" aria-hidden="true">
        <span className="lifeline-name">50/50</span>
        <span className="lifeline-status">{available ? t.fiftyLeft : t.fiftyUsed}</span>
      </span>
    </button>
  );
}
