import { LANGUAGES } from '../../i18n/translations';
import styles from './LanguageToggle.module.css';

const LANGUAGE_ORDER = ['pt', 'en'];

export default function LanguageToggle({ language, onChange, t }) {
  return (
    <div className={styles.toggle} role="group" aria-label={t('language.label')}>
      {LANGUAGE_ORDER.map(code => {
        const option = LANGUAGES[code];
        const active = language === code;

        return (
          <button
            key={option.code}
            type="button"
            className={`${styles.option} ${active ? styles.active : ''}`}
            aria-pressed={active}
            aria-label={option.label}
            title={option.label}
            onClick={() => onChange(option.code)}
          >
            {option.shortLabel}
          </button>
        );
      })}
    </div>
  );
}
