import { ORIGIN_OPTIONS, SEX_OPTIONS, STAT_FIELDS } from '../../i18n/translations';
import styles from './FilterBar.module.css';

export default function FilterBar({ filters, sort, onFilterChange, onSortChange, t }) {
  function toggleFilter(key, value) {
    const current = filters[key];
    onFilterChange(key, current === value ? null : value);
  }

  function toggleDirection() {
    onSortChange(sort.field);
  }

  return (
    <div className={styles.bar}>
      <div className={styles.row}>
        <input
          type="text"
          className={styles.search}
          placeholder={t('filters.searchPlaceholder')}
          value={filters.name}
          onChange={event => onFilterChange('name', event.target.value)}
        />

        <div className={styles.chipGroup}>
          <span className={styles.chipLabel}>{t('filters.origin')}</span>
          {ORIGIN_OPTIONS.map(option => (
            <button
              key={option.value}
              type="button"
              className={`${styles.chip} ${filters.origin === option.value ? styles.active : ''}`}
              onClick={() => toggleFilter('origin', option.value)}
            >
              <span className={styles.dot} />
              {t(option.labelKey)}
            </button>
          ))}
        </div>

        <div className={styles.chipGroup}>
          <span className={styles.chipLabel}>{t('filters.sex')}</span>
          {SEX_OPTIONS.map(option => (
            <button
              key={option.value}
              type="button"
              className={`${styles.chip} ${styles[option.style] || ''} ${filters.sex === option.value ? styles.active : ''}`}
              onClick={() => toggleFilter('sex', option.value)}
            >
              <span className={styles.dot} />
              {t(option.labelKey)}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.row}>
        <span className={styles.chipLabel}>{t('filters.sortBy')}</span>

        <button
          type="button"
          className={`${styles.sortChip} ${!sort.field ? styles.active : ''}`}
          onClick={() => onSortChange(null)}
        >
          <span className={styles.sDot} />
          {t('filters.default')}
        </button>

        {STAT_FIELDS.map(option => (
          <button
            key={option.field}
            type="button"
            className={`${styles.sortChip} ${sort.field === option.field ? styles.active : ''}`}
            onClick={() => onSortChange(option.field)}
          >
            <span className={styles.sDot} />
            {t(option.labelKey)}
          </button>
        ))}

        {sort.field && (
          <button type="button" className={styles.dirBtn} onClick={toggleDirection}>
            {sort.dir === 'desc' ? `▼ ${t('filters.highest')}` : `▲ ${t('filters.lowest')}`}
          </button>
        )}
      </div>
    </div>
  );
}
