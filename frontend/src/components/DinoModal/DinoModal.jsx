import { useEffect, useState } from 'react';
import { ORIGIN_OPTIONS, SEX_OPTIONS, STAT_FIELDS } from '../../i18n/translations';
import { updateDino } from '../../services/api';
import styles from './DinoModal.module.css';

const INITIAL_FORM = {
  name: '',
  sex: '',
  origin: '',
  wild_level: '',
  current_level: '',
  health: '',
  stamina: '',
  oxygen: '',
  food: '',
  weight: '',
  damage: '',
  speed: '',
  torpor: '',
  paternal_mutations: 0,
  maternal_mutations: 0,
  notes: '',
};

const FLOAT_FIELDS = ['health', 'stamina', 'oxygen', 'food', 'weight', 'damage', 'speed', 'torpor'];
const INTEGER_FIELDS = ['wild_level', 'current_level', 'paternal_mutations', 'maternal_mutations'];

function formatDate(dateString, language) {
  if (!dateString) return '-';

  return new Date(dateString).toLocaleDateString(language === 'pt' ? 'pt-BR' : 'en-US', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function parsePayload(form) {
  const payload = { ...form };

  Object.keys(payload).forEach(key => {
    if (payload[key] === '') payload[key] = null;
  });

  FLOAT_FIELDS.forEach(field => {
    if (payload[field] !== null) payload[field] = parseFloat(payload[field]);
  });

  INTEGER_FIELDS.forEach(field => {
    if (payload[field] !== null) payload[field] = parseInt(payload[field], 10);
  });

  return payload;
}

export default function DinoModal({ dino, onClose, onSave, language, t }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    if (dino) {
      setForm({
        name: dino.name ?? '',
        sex: dino.sex ?? '',
        origin: dino.origin ?? '',
        wild_level: dino.wild_level ?? '',
        current_level: dino.current_level ?? '',
        health: dino.health ?? '',
        stamina: dino.stamina ?? '',
        oxygen: dino.oxygen ?? '',
        food: dino.food ?? '',
        weight: dino.weight ?? '',
        damage: dino.damage ?? '',
        speed: dino.speed ?? '',
        torpor: dino.torpor ?? '',
        paternal_mutations: dino.paternal_mutations ?? 0,
        maternal_mutations: dino.maternal_mutations ?? 0,
        notes: dino.notes ?? '',
      });
      setStatus(null);
    }
  }, [dino]);

  function handleField(key, value) {
    setForm(prev => ({ ...prev, [key]: value }));
  }

  async function handleSave() {
    setSaving(true);
    setStatus(null);

    try {
      const updated = await updateDino(dino.id, parsePayload(form));
      setStatus({ type: 'success', msg: `✓ ${t('modal.success')}` });
      onSave(updated);
      setTimeout(() => onClose(), 1000);
    } catch (err) {
      setStatus({ type: 'error', msg: `✕ ${err.message}` });
    } finally {
      setSaving(false);
    }
  }

  if (!dino) return null;

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={event => event.stopPropagation()}>
        <div className={styles.modalHeader}>
          <div className={styles.modalTitle}>
            <span className={styles.titleName}>{dino.name || t('dino.unnamed')}</span>
            <span className={styles.titleSub}>
              #{dino.id} - {t('dino.registeredAt', { date: formatDate(dino.created_at, language) })}
            </span>
          </div>
          <button type="button" className={styles.closeBtn} onClick={onClose}>×</button>
        </div>

        <div className={styles.modalBody}>
          <div className={styles.colLeft}>
            <div className="form-section-title">{t('modal.identification')}</div>
            <div className="form-group">
              <label>{t('panel.name')}</label>
              <input
                type="text"
                value={form.name}
                onChange={event => handleField('name', event.target.value)}
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>{t('panel.sex')}</label>
                <select value={form.sex} onChange={event => handleField('sex', event.target.value)}>
                  <option value="">- {t('panel.select')} -</option>
                  {SEX_OPTIONS.map(option => (
                    <option key={option.value} value={option.value}>{t(option.labelKey)}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>{t('panel.origin')}</label>
                <select value={form.origin} onChange={event => handleField('origin', event.target.value)}>
                  <option value="">- {t('panel.select')} -</option>
                  {ORIGIN_OPTIONS.map(option => (
                    <option key={option.value} value={option.value}>{t(option.labelKey)}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>{t('panel.wildLevel')}</label>
                <input
                  type="number"
                  min="0"
                  value={form.wild_level}
                  onChange={event => handleField('wild_level', event.target.value)}
                />
              </div>
              <div className="form-group">
                <label>{t('panel.currentLevel')}</label>
                <input
                  type="number"
                  min="0"
                  value={form.current_level}
                  onChange={event => handleField('current_level', event.target.value)}
                />
              </div>
            </div>

            <div className="form-section-title" style={{ marginTop: '8px' }}>{t('modal.mutations')}</div>
            <div className="form-row">
              <div className="form-group">
                <label>{t('panel.paternalMutations')}</label>
                <input
                  type="number"
                  min="0"
                  value={form.paternal_mutations}
                  onChange={event => handleField('paternal_mutations', event.target.value)}
                />
              </div>
              <div className="form-group">
                <label>{t('panel.maternalMutations')}</label>
                <input
                  type="number"
                  min="0"
                  value={form.maternal_mutations}
                  onChange={event => handleField('maternal_mutations', event.target.value)}
                />
              </div>
            </div>
          </div>

          <div className={styles.colRight}>
            <div className="form-section-title">{t('modal.attributes')}</div>
            <div className={styles.statsGrid}>
              {STAT_FIELDS.map(stat => (
                <div key={stat.field} className={styles.statRow}>
                  <span className={styles.statIcon}>{stat.icon}</span>
                  <label className={styles.statLabel}>{t(stat.labelKey)}</label>
                  <input
                    type="number"
                    min="0"
                    step={stat.pct ? '0.1' : '1'}
                    className={styles.statInput}
                    value={form[stat.field]}
                    onChange={event => handleField(stat.field, event.target.value)}
                  />
                </div>
              ))}
            </div>

            <div className="form-section-title" style={{ marginTop: '8px' }}>{t('modal.notes')}</div>
            <div className="form-group">
              <textarea
                value={form.notes}
                onChange={event => handleField('notes', event.target.value)}
                placeholder={t('panel.notesPlaceholder')}
                style={{ minHeight: '80px' }}
              />
            </div>
          </div>
        </div>

        <div className={styles.modalFooter}>
          {status && (
            <div className={`${styles.status} ${styles[status.type]}`}>
              {status.msg}
            </div>
          )}
          <div className={styles.footerActions}>
            <button type="button" className={styles.btnCancel} onClick={onClose}>{t('modal.cancel')}</button>
            <button type="button" className={styles.btnSave} onClick={handleSave} disabled={saving}>
              {saving ? t('modal.saving') : t('modal.save')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
