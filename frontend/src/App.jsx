import { useCallback, useRef, useState } from 'react';
import Carousel from './components/Carousel/Carousel';
import DinoCard from './components/DinoCard/DinoCard';
import DinoModal from './components/DinoModal/DinoModal';
import FilterBar from './components/FilterBar/FilterBar';
import LanguageToggle from './components/LanguageToggle/LanguageToggle';
import SidePanel from './components/SidePanel/SidePanel';
import { useDinos } from './hooks/useDinos';
import { LANGUAGE_KEY, translate } from './i18n/translations';

const FOLDERS_KEY = 'ark_folders';
const FOLDER_MAP_KEY = 'ark_folder_map';

function getFolders() {
  try {
    return JSON.parse(localStorage.getItem(FOLDERS_KEY) || '[]');
  } catch {
    return [];
  }
}

function getInitialLanguage() {
  const storedLanguage = localStorage.getItem(LANGUAGE_KEY);
  return storedLanguage === 'pt' ? 'pt' : 'en';
}

export default function App() {
  const [panelOpen, setPanelOpen] = useState(false);
  const [activeFolder, setActiveFolder] = useState(null);
  const [folders, setFolders] = useState(getFolders);
  const [selectedDino, setSelectedDino] = useState(null);
  const [language, setLanguage] = useState(getInitialLanguage);

  const toastRef = useRef(null);
  const toastTimer = useRef(null);

  const {
    dinos,
    loading,
    error,
    filters,
    sort,
    reload,
    removeDino,
    updateFilter,
    updateSort,
  } = useDinos();

  const t = useCallback((key, params) => translate(language, key, params), [language]);

  function handleLanguageChange(nextLanguage) {
    setLanguage(nextLanguage);
    localStorage.setItem(LANGUAGE_KEY, nextLanguage);
  }

  function showToast(message, type = 'success') {
    const element = toastRef.current;
    if (!element) return;

    element.textContent = message;
    element.className = `toast show ${type}`;
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => {
      element.className = 'toast';
    }, 3500);
  }

  async function handleDelete(id, name) {
    const displayName = name || t('dino.unnamed');
    if (!confirm(t('messages.deleteConfirm', { name: displayName }))) return;

    try {
      await removeDino(id);
      showToast(t('messages.deleted', { name: displayName }), 'success');
    } catch {
      showToast(t('messages.deleteError'), 'error');
    }
  }

  function getFilteredDinos() {
    if (activeFolder === null) return dinos;
    return dinos.filter(dino => dino.folder_id === activeFolder);
  }

  function getBestDinoId() {
    if (!sort.field) return null;

    const filteredDinos = getFilteredDinos();
    if (filteredDinos.length === 0) return null;

    return filteredDinos.reduce((best, dino) => {
      const bestValue = parseFloat(best[sort.field]) || 0;
      const dinoValue = parseFloat(dino[sort.field]) || 0;
      return dinoValue > bestValue ? dino : best;
    }, filteredDinos[0]).id;
  }

  function handleNewDino(dinoId, folderId) {
    if (dinoId && folderId) {
      const map = JSON.parse(localStorage.getItem(FOLDER_MAP_KEY) || '{}');
      map[dinoId] = parseInt(folderId, 10);
      localStorage.setItem(FOLDER_MAP_KEY, JSON.stringify(map));
    }

    reload();
    showToast(t('messages.registered'), 'success');
  }

  function handleDeleteFolder(folder) {
    const count = dinos.filter(dino => dino.folder_id === folder.id).length;
    if (!confirm(t('folders.deleteConfirm', { name: folder.name, count }))) return;

    const map = JSON.parse(localStorage.getItem(FOLDER_MAP_KEY) || '{}');
    Object.keys(map).forEach(dinoId => {
      if (String(map[dinoId]) === String(folder.id)) delete map[dinoId];
    });
    localStorage.setItem(FOLDER_MAP_KEY, JSON.stringify(map));
    setFolders(current => {
      const updated = current.filter(item => item.id !== folder.id);
      localStorage.setItem(FOLDERS_KEY, JSON.stringify(updated));
      return updated;
    });
    if (activeFolder === folder.id) setActiveFolder(null);
    reload();
  }

  const filteredDinos = getFilteredDinos();
  const bestDinoId = getBestDinoId();

  return (
    <>
      <header className="app-header">
        <div className="app-brand">
          Ark <span>Breeding Tool</span>
        </div>
        <LanguageToggle language={language} onChange={handleLanguageChange} t={t} />
      </header>

      <Carousel
        dinos={dinos}
        activeFolder={activeFolder}
        onFolderChange={setActiveFolder}
        folders={folders}
        onFoldersChange={setFolders}
        onDeleteFolder={handleDeleteFolder}
        t={t}
      />

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden', position: 'relative' }}>
        <SidePanel
          open={panelOpen}
          onClose={() => setPanelOpen(prev => !prev)}
          onSuccess={handleNewDino}
          folders={folders}
          t={t}
        />

        <div style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}>
          <FilterBar
            filters={filters}
            sort={sort}
            onFilterChange={updateFilter}
            onSortChange={updateSort}
            t={t}
          />

          <div className="dino-content">
            {loading && (
              <div style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', padding: '40px', textAlign: 'center' }}>
                {t('app.loading')}
              </div>
            )}
            {error && (
              <div style={{ color: 'var(--danger)', fontFamily: 'var(--font-mono)', padding: '40px', textAlign: 'center' }}>
                {error}
              </div>
            )}

            {!loading && !error && filteredDinos.length === 0 && (
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '12px',
                height: '100%',
                color: 'var(--text-muted)',
              }}>
                <div style={{ fontFamily: 'var(--font-head)', fontSize: '20px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase' }}>
                  {t('app.emptyTitle')}
                </div>
                <div style={{ fontSize: '16px' }}>
                  {t('app.emptySubtitle')}
                </div>
              </div>
            )}

            {!loading && !error && filteredDinos.length > 0 && (
              <div className="dino-grid">
                {filteredDinos.map(dino => (
                  <DinoCard
                    key={dino.id}
                    dino={dino}
                    folder={folders.find(folder => String(folder.id) === String(dino.folder_id))}
                    sortField={sort.field}
                    onDelete={handleDelete}
                    isBest={dino.id === bestDinoId}
                    onClick={() => setSelectedDino(dino)}
                    t={t}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <DinoModal
        dino={selectedDino}
        onClose={() => setSelectedDino(null)}
        onSave={reload}
        language={language}
        t={t}
      />

      <div ref={toastRef} className="toast" />
    </>
  );
}
