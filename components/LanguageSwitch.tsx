import { LANGS, useI18n, type Lang } from "@/lib/i18n";

const NAMES: Record<Lang, { label: string; lang: string }> = {
  en: { label: "English", lang: "en" },
  ar: { label: "العربية", lang: "ar" },
};

type Props = { onChange: (lang: Lang) => void };

/** English / العربية toggle. */
export function LanguageSwitch({ onChange }: Props) {
  const { lang, t } = useI18n();
  return (
    <div className="lang-switch" role="group" aria-label={t.languageLabel}>
      {LANGS.map((l) => (
        <button
          key={l}
          type="button"
          lang={NAMES[l].lang}
          className={`lang-option${l === lang ? " lang-option--on" : ""}`}
          aria-pressed={l === lang}
          onClick={() => onChange(l)}
        >
          {NAMES[l].label}
        </button>
      ))}
    </div>
  );
}
