import { useCallback, useEffect, useState } from 'react';
import { deleteDino, fetchDinos } from '../services/api';

const FOLDER_MAP_KEY = 'ark_folder_map';
const LEGACY_FOLDER_MAP_KEY = 'ark_pasta_map';

function readFolderMap() {
  const storedMap = localStorage.getItem(FOLDER_MAP_KEY);
  const legacyMap = localStorage.getItem(LEGACY_FOLDER_MAP_KEY);

  try {
    const parsedMap = JSON.parse(storedMap || legacyMap || '{}');
    if (!storedMap && legacyMap) {
      localStorage.setItem(FOLDER_MAP_KEY, JSON.stringify(parsedMap));
    }
    return parsedMap;
  } catch {
    return {};
  }
}

export function useDinos() {
  const [dinos, setDinos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [filters, setFilters] = useState({
    name: '',
    origin: null,
    sex: null,
  });

  const [sort, setSort] = useState({
    field: null,
    dir: 'desc',
  });

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const params = {
        name: filters.name || undefined,
        origin: filters.origin || undefined,
        sex: filters.sex || undefined,
        order_by: sort.field || undefined,
        desc: sort.dir === 'desc',
      };

      const data = await fetchDinos(params);
      const folderMap = readFolderMap();
      setDinos(data.map(dino => ({ ...dino, folder_id: folderMap[dino.id] ?? null })));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters, sort]);

  useEffect(() => {
    load();
  }, [load]);

  const removeDino = useCallback(async (id) => {
    await deleteDino(id);
    setDinos(prev => prev.filter(dino => dino.id !== id));
  }, []);

  const updateFilter = useCallback((key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  }, []);

  const updateSort = useCallback((field) => {
    if (!field) {
      setSort({ field: null, dir: 'desc' });
      return;
    }

    setSort(prev => ({
      field,
      dir: prev.field === field && prev.dir === 'desc' ? 'asc' : 'desc',
    }));
  }, []);

  return {
    dinos,
    loading,
    error,
    filters,
    sort,
    reload: load,
    removeDino,
    updateFilter,
    updateSort,
  };
}
