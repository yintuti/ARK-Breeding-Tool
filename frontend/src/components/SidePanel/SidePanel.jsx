import { useEffect, useRef, useState } from 'react';
import { ORIGIN_OPTIONS, SEX_OPTIONS, STAT_FIELDS } from '../../i18n/translations';
import { analyzeDino, createDino } from '../../services/api';
import styles from './SidePanel.module.css';

const INITIAL_FORM = {
  name: '',
  sex: '',
  origin: '',
  wild_level: '',
  current_level: '',
  paternal_mutations: '0',
  maternal_mutations: '0',
  notes: '',
  folder: '',
};

export default function SidePanel({ open, onClose, onSuccess, folders, t }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState(null);
  const [review, setReview] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const fileInputRef = useRef(null);
  const savingRef = useRef(false);

  useEffect(() => {
    if (!imageFile) {
      setImagePreview(null);
      return;
    }
    const url = URL.createObjectURL(imageFile);
    setImagePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  function handleField(key, value) {
    setForm(prev => ({ ...prev, [key]: value }));
  }

  function handleFile(file) {
    if (file && file.type.startsWith('image/')) {
      setImageFile(file);
      setReview(null);
      setStatus(null);
    }
  }

  function handleDrop(event) {
    event.preventDefault();
    handleFile(event.dataTransfer.files[0]);
  }

  function resetForm() {
    setForm(INITIAL_FORM);
    setImageFile(null);
    setStatus(null);
    setReview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  async function handleAnalyze() {
    if (!imageFile) {
      setStatus({ type: 'error', msg: t('panel.selectScreenshotError') });
      return;
    }

    setUploading(true);
    setStatus(null);

    try {
      const result = await analyzeDino(imageFile);
      setReview(Object.fromEntries(STAT_FIELDS.map(stat => [stat.field, result[stat.field] == null ? '' : String(result[stat.field])])));
    } catch (err) {
      setStatus({ type: 'error', msg: `✕ ${err.message}` });
    } finally {
      setUploading(false);
    }
  }

  async function handleSave() {
    if (savingRef.current) return;
    if (!form.name.trim()) {
      setStatus({ type: 'error', msg: t('panel.nameRequiredError') });
      return;
    }
    const missing = STAT_FIELDS.filter(stat => String(review[stat.field]).trim() === '');
    const stats = Object.fromEntries(STAT_FIELDS.map(stat => [stat.field, review[stat.field].trim() === '' ? null : Number(review[stat.field].replace(',', '.'))]));
    const invalid = STAT_FIELDS.find(stat => stats[stat.field] !== null && (!Number.isFinite(stats[stat.field]) || stats[stat.field] < 0));
    if (invalid) {
      setStatus({ type: 'error', msg: t('panel.reviewInvalid', { field: t(invalid.labelKey) }) });
      return;
    }
    if (missing.length && !confirm(t('panel.reviewIncompleteConfirm', { fields: missing.map(stat => t(stat.labelKey)).join(', ') }))) return;
    savingRef.current = true;
    setUploading(true);
    setStatus(null);
    try {
      const result = await createDino({
        ...stats,
        name: form.name.trim(),
        sex: form.sex || null,
        origin: form.origin || null,
        wild_level: form.wild_level === '' ? null : Number(form.wild_level),
        current_level: form.current_level === '' ? null : Number(form.current_level),
        paternal_mutations: Number(form.paternal_mutations) || 0,
        maternal_mutations: Number(form.maternal_mutations) || 0,
        notes: form.notes || null,
      });
      setStatus({ type: 'success', msg: t('panel.success', { name: form.name }) });
      onSuccess(result.id, form.folder);
      resetForm();
      setTimeout(() => onClose(), 1200);
    } catch (err) {
      setStatus({ type: 'error', msg: `✕ ${err.message}` });
    } finally {
      savingRef.current = false;
      setUploading(false);
    }
  }

  return (
    <>
      {open && <div className={styles.backdrop} onClick={onClose} />}

      <button
        type="button"
        className={`${styles.triggerBtn} ${open ? styles.hidden : ''}`}
        onClick={onClose}
        title={t('panel.openTitle')}
      >
        ▶
      </button>

      <aside className={`${styles.panel} ${open ? styles.open : ''}`}>
        <div className={styles.panelHeader}>
          <h2 className={styles.panelTitle}>{t('panel.title')}</h2>
          <button type="button" className={styles.closeBtn} onClick={onClose} title={t('panel.close')}>×</button>
        </div>

        <div className={styles.panelBody}>
          <div className="form-section-title">{t('panel.screenshotSection')}</div>
          <div
            className={`${styles.uploadZone} ${imageFile ? styles.hasFile : ''}`}
            onDragOver={event => event.preventDefault()}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={event => handleFile(event.target.files[0])}
            />
            {imageFile ? (
              <>
                <span className={styles.uploadIcon}>✓</span>
                <span className={styles.uploadFilename}>{imageFile.name}</span>
              </>
            ) : (
              <>
                <span className={styles.uploadIcon}>🖼️</span>
                <span className={styles.uploadText}>{t('panel.uploadReady')}</span>
                <span className={styles.uploadSub}>{t('panel.uploadHint')}</span>
              </>
            )}
          </div>

          {review && (
            <div className={styles.review}>
              <div className="form-section-title">{t('panel.reviewTitle')}</div>
              <p className={styles.reviewHint}>{t('panel.reviewHint')}</p>
              {STAT_FIELDS.some(stat => review[stat.field] === '') && (
                <p className={styles.reviewWarning}>{t('panel.reviewMissing', { fields: STAT_FIELDS.filter(stat => review[stat.field] === '').map(stat => t(stat.labelKey)).join(', ') })}</p>
              )}
              {imagePreview && <img className={styles.previewImage} src={imagePreview} alt={t('panel.screenshotSection')} />}
              <div className={styles.reviewGrid}>
                {STAT_FIELDS.map(stat => (
                  <label key={stat.field} className="form-group">
                    <span>{stat.icon} {t(stat.labelKey)}{stat.pct ? ' (%)' : ''}</span>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={review[stat.field]}
                      onChange={event => setReview(prev => ({ ...prev, [stat.field]: event.target.value }))}
                      className={review[stat.field] === '' ? styles.missing : ''}
                    />
                  </label>
                ))}
              </div>
            </div>
          )}

          <div className="form-section-title">{t('panel.identification')}</div>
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
          </div>

          <div className="form-section-title">{t('panel.history')}</div>
          <div className="form-row">
            <div className="form-group">
              <label>{t('panel.origin')}</label>
              <select value={form.origin} onChange={event => handleField('origin', event.target.value)}>
                <option value="">- {t('panel.select')} -</option>
                {ORIGIN_OPTIONS.map(option => (
                  <option key={option.value} value={option.value}>{t(option.labelKey)}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>{t('panel.wildLevel')}</label>
              <input
                type="number"
                min="0"
                placeholder={t('panel.wildLevelPlaceholder')}
                value={form.wild_level}
                onChange={event => handleField('wild_level', event.target.value)}
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label>{t('panel.currentLevel')}</label>
              <input
                type="number"
                min="0"
                placeholder={t('panel.currentLevelPlaceholder')}
                value={form.current_level}
                onChange={event => handleField('current_level', event.target.value)}
              />
            </div>
          </div>

          <div className="form-section-title">{t('panel.mutations')}</div>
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

          {folders && folders.length > 0 && (
            <>
              <div className="form-section-title">{t('panel.folder')}</div>
              <div className="form-group">
                <label>{t('panel.assignFolder')}</label>
                <select value={form.folder} onChange={event => handleField('folder', event.target.value)}>
                  <option value="">- {t('panel.noFolder')} -</option>
                  {folders.map(folder => (
                    <option key={folder.id} value={folder.id}>{folder.icon} {folder.name}</option>
                  ))}
                </select>
              </div>
            </>
          )}

          <div className="form-section-title">{t('panel.notes')}</div>
          <div className="form-group">
            <textarea
              placeholder={t('panel.notesPlaceholder')}
              value={form.notes}
              onChange={event => handleField('notes', event.target.value)}
            />
          </div>

          {status && (
            <div className={`${styles.status} ${styles[status.type]}`}>
              {status.msg}
            </div>
          )}

          <button
            type="button"
            className={styles.submitBtn}
            onClick={review ? handleSave : handleAnalyze}
            disabled={uploading}
          >
            {uploading ? t('panel.processing') : review ? t('panel.saveReviewed') : t('panel.analyze')}
          </button>
        </div>
      </aside>
    </>
  );
}
