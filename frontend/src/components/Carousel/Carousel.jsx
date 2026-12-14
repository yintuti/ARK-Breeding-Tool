import { useEffect, useRef, useState } from 'react';
import styles from './Carousel.module.css';

const FOLDERS_KEY = 'ark_folders';

export default function Carousel({ dinos, activeFolder, onFolderChange, folders, onFoldersChange, onDeleteFolder, t }) {
  const [expanded, setExpanded] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalName, setModalName] = useState('');
  const trackRef = useRef(null);
  const [scrollEdges, setScrollEdges] = useState({ left: false, right: false });

  function updateScrollEdges() {
    const track = trackRef.current;
    if (!track) return;
    setScrollEdges({
      left: track.scrollLeft > 2,
      right: track.scrollLeft + track.clientWidth < track.scrollWidth - 2,
    });
  }

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const observer = new ResizeObserver(updateScrollEdges);
    observer.observe(track);
    requestAnimationFrame(updateScrollEdges);
    return () => observer.disconnect();
  }, [folders.length, expanded]);

  function scrollFolders(direction) {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: direction * Math.max(152, track.clientWidth * 0.75), behavior: 'smooth' });
  }

  function saveFolders(updatedFolders) {
    onFoldersChange(updatedFolders);
    localStorage.setItem(FOLDERS_KEY, JSON.stringify(updatedFolders));
  }

  function handleCreateFolder() {
    const name = modalName.trim();
    if (!name) return;

    const newFolder = { id: Date.now(), name, icon: '📁' };
    saveFolders([...folders, newFolder]);
    setModalName('');
    setShowModal(false);
  }

  function countDinos(folderId) {
    return dinos.filter(dino => dino.folder_id === folderId).length;
  }

  const folderItems = [
    { id: null, name: t('folders.all'), icon: '🌐', count: dinos.length },
    ...folders.map(folder => ({ ...folder, count: countDinos(folder.id) })),
  ];

  return (
    <>
      <section className={`${styles.section} ${expanded ? styles.expanded : ''}`}>
        <div className={styles.track} ref={trackRef} onScroll={updateScrollEdges}>
          {folderItems.map(folder => (
            <div
              key={folder.id ?? 'all'}
              className={`${styles.card} ${activeFolder === folder.id ? styles.active : ''}`}
              onClick={() => onFolderChange(folder.id)}
            >
              <span className={styles.fIcon}>{folder.icon}</span>
              <span className={styles.fName}>{folder.name}</span>
              <span className={styles.fCount}>{t('folders.count', { count: folder.count })}</span>
              {folder.id !== null && <button type="button" className={styles.deleteBtn} title={t('folders.delete')} aria-label={t('folders.deleteNamed', { name: folder.name })} onClick={event => { event.stopPropagation(); onDeleteFolder(folder); }}>×</button>}
            </div>
          ))}
          <div
            className={`${styles.card} ${styles.addCard}`}
            onClick={() => setShowModal(true)}
          >
            <span className={styles.fIcon}>+</span>
            <span className={styles.fName} style={{ color: 'var(--text-muted)' }}>{t('folders.add')}</span>
          </div>
        </div>

        {(scrollEdges.left || scrollEdges.right) && !expanded && (
          <>
            <button type="button" className={`${styles.scrollBtn} ${styles.scrollPrev}`} onClick={() => scrollFolders(-1)} disabled={!scrollEdges.left} aria-label={t('folders.previous')} title={t('folders.previous')}>‹</button>
            <button type="button" className={`${styles.scrollBtn} ${styles.scrollNext}`} onClick={() => scrollFolders(1)} disabled={!scrollEdges.right} aria-label={t('folders.next')} title={t('folders.next')}>›</button>
          </>
        )}

        <div className={styles.list}>
          {folderItems.map(folder => (
            <div
              key={folder.id ?? 'all'}
              className={`${styles.listItem} ${activeFolder === folder.id ? styles.active : ''}`}
              onClick={() => onFolderChange(folder.id)}
            >
              <span className={styles.fIcon}>{folder.icon}</span>
              <span className={styles.fName}>{folder.name}</span>
              <span className={styles.fCount}>{folder.count}</span>
              {folder.id !== null && <button type="button" className={styles.deleteBtn} title={t('folders.delete')} aria-label={t('folders.deleteNamed', { name: folder.name })} onClick={event => { event.stopPropagation(); onDeleteFolder(folder); }}>×</button>}
            </div>
          ))}
          <div
            className={`${styles.listItem} ${styles.addListItem}`}
            onClick={() => setShowModal(true)}
          >
            <span className={styles.fIcon}>+</span>
            <span style={{ color: 'var(--text-muted)' }}>{t('folders.add')}</span>
          </div>
        </div>

        <button
          type="button"
          className={styles.expandBtn}
          onClick={() => setExpanded(prev => !prev)}
          title={t('folders.expand')}
        >
          {expanded ? '▴' : '▾'}
        </button>
      </section>

      {showModal && (
        <div className={styles.modalOverlay} onClick={() => setShowModal(false)}>
          <div className={styles.modalBox} onClick={event => event.stopPropagation()}>
            <h3 className={styles.modalTitle}>{t('folders.modalTitle')}</h3>

            <div className="form-group">
              <label>{t('folders.name')}</label>
              <input
                type="text"
                placeholder={t('folders.namePlaceholder')}
                value={modalName}
                onChange={event => setModalName(event.target.value)}
                onKeyDown={event => event.key === 'Enter' && handleCreateFolder()}
                autoFocus
              />
            </div>

            <div className={styles.modalActions}>
              <button type="button" className={styles.btnCancel} onClick={() => setShowModal(false)}>
                {t('modal.cancel')}
              </button>
              <button type="button" className={styles.btnOk} onClick={handleCreateFolder}>
                {t('folders.create')}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
