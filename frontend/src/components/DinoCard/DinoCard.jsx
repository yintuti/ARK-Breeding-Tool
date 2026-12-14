import { getOptionLabel, ORIGIN_OPTIONS, SEX_OPTIONS, STAT_FIELDS } from '../../i18n/translations';
import styles from './DinoCard.module.css';

function formatStat(value, pct = false) {
  if (value === null || value === undefined) return '-';
  const parsedValue = parseFloat(value);
  if (Number.isNaN(parsedValue)) return '-';
  if (pct) return `${parsedValue.toFixed(1)}%`;
  return parsedValue % 1 === 0 ? parsedValue.toString() : parsedValue.toFixed(1);
}

function getSexClass(sex) {
  if (sex === 'Male') return 'badge-male';
  if (sex === 'Female') return 'badge-female';
  return 'badge-neutral';
}

export default function DinoCard({ dino, folder, sortField, onDelete, isBest, onClick, t }) {
  const sexOption = SEX_OPTIONS.find(option => option.value === dino.sex);
  const sexBadge = dino.sex ? (
    <span className={`badge ${getSexClass(dino.sex)}`}>
      {sexOption?.icon} {getOptionLabel(SEX_OPTIONS, dino.sex, t)}
    </span>
  ) : null;

  const originBadge = dino.origin ? (
    <span className={`badge ${dino.origin === 'Tamed' ? 'badge-tamed' : 'badge-born'}`}>
      {getOptionLabel(ORIGIN_OPTIONS, dino.origin, t)}
    </span>
  ) : null;

  return (
    <div
      className={`${styles.card} ${isBest ? styles.best : ''}`}
      onClick={onClick}
    >
      <div className={styles.header}>
        <div className={styles.badges}>
          <span className={styles.folderBadge} title={folder?.name || t('panel.noFolder')}>
            {folder?.icon || '📁'} {folder?.name || t('panel.noFolder')}
          </span>
          {isBest && sortField && (
            <span className={styles.bestBadge}>★</span>
          )}
          {sexBadge}
          {originBadge}
        </div>
        <div className={styles.name}>{dino.name || t('dino.unnamed')}</div>
        <div className={styles.level}>
          {t('dino.wildLevel')}: <span>{dino.wild_level ?? '-'}</span>
        </div>
      </div>

      <div className={styles.statsGrid}>
        {STAT_FIELDS.map(stat => (
          <div
            key={stat.field}
            className={`${styles.statRow} ${sortField === stat.field ? styles.highlight : ''}`}
          >
            <span className={styles.sIcon}>{stat.icon}</span>
            <span className={styles.sLabel}>{t(stat.shortLabelKey)}</span>
            <span className={styles.sValue}>{formatStat(dino[stat.field], stat.pct)}</span>
          </div>
        ))}
      </div>

      <div className={styles.footer}>
        <span className={styles.mutInfo}>
          🧬 <span>{dino.paternal_mutations ?? 0}</span> / <span>{dino.maternal_mutations ?? 0}</span>
        </span>
        <button
          type="button"
          className={styles.delBtn}
          onClick={event => {
            event.stopPropagation();
            onDelete(dino.id, dino.name);
          }}
          title={t('actions.remove')}
        >
          🗑
        </button>
      </div>
    </div>
  );
}
