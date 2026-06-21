import { LANGUAGES } from '../../i18n/translations';
import styles from './LanguageToggle.module.css';

const LANGUAGE_ORDER = ['en', 'pt'];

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
            title={option.label}
            onClick={() => onChange(option.code)}
          >
            <span className={styles.flag} aria-hidden="true">{option.flag}</span>
            <span className={styles.label}>{option.shortLabel}</span>
          </button>
        );
      })}
    </div>
  );
}
