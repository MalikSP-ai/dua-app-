import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import metadataJson from '../../assets/metadata.json';

export interface Dua {
  id: number;
  filename: string;
  path: string;
  title: string;
  arabic_name: string | null;
  category: string;
  tags: string[];
  description?: string;
  isCustom?: boolean;
}

const FAVORITES_KEY = 'dua_favorites';
const CUSTOM_DUAS_KEY = 'custom_duas';

const bundledDuas: Dua[] = metadataJson as Dua[];

// --- Custom duas ---

let customDuasCache: Dua[] = [];
let customDuasListeners: Array<(duas: Dua[]) => void> = [];

function notifyCustomDuasListeners() {
  customDuasListeners.forEach(fn => fn([...customDuasCache]));
}

async function loadCustomDuas(): Promise<Dua[]> {
  const stored = await AsyncStorage.getItem(CUSTOM_DUAS_KEY);
  if (stored) {
    customDuasCache = JSON.parse(stored);
  }
  return customDuasCache;
}

async function persistCustomDuas(duas: Dua[]) {
  customDuasCache = duas;
  await AsyncStorage.setItem(CUSTOM_DUAS_KEY, JSON.stringify(duas));
  notifyCustomDuasListeners();
}

// --- Hooks ---

export function useDuas(): Dua[] {
  const [customDuas, setCustomDuas] = useState<Dua[]>(customDuasCache);

  useEffect(() => {
    loadCustomDuas().then(setCustomDuas);
    customDuasListeners.push(setCustomDuas);
    return () => {
      customDuasListeners = customDuasListeners.filter(fn => fn !== setCustomDuas);
    };
  }, []);

  return [...bundledDuas, ...customDuas];
}

export function useAddCustomDua() {
  return useCallback(
    async (data: {
      title: string;
      arabic_name: string | null;
      category: string;
      tags: string[];
      description: string;
      path: string;
    }) => {
      const existing = customDuasCache.length > 0 ? customDuasCache : await loadCustomDuas();
      const maxId = existing.reduce((max, d) => Math.max(max, d.id), 1000);
      const newDua: Dua = {
        id: maxId + 1,
        filename: '',
        path: data.path,
        title: data.title,
        arabic_name: data.arabic_name,
        category: data.category,
        tags: data.tags,
        description: data.description,
        isCustom: true,
      };
      await persistCustomDuas([...existing, newDua]);
    },
    []
  );
}

export function useRemoveCustomDua() {
  return useCallback(async (id: number) => {
    const existing = customDuasCache.length > 0 ? customDuasCache : await loadCustomDuas();
    await persistCustomDuas(existing.filter(d => d.id !== id));
  }, []);
}

export function useSearch(query: string): Dua[] {
  const duas = useDuas();
  if (!query.trim()) return duas;

  const q = query.toLowerCase().trim();
  return duas.filter(dua => {
    if (dua.title.toLowerCase().includes(q)) return true;
    if (dua.arabic_name?.toLowerCase().includes(q)) return true;
    if (dua.category.toLowerCase().includes(q)) return true;
    if (dua.tags.some(tag => tag.toLowerCase().includes(q))) return true;
    if (dua.description?.toLowerCase().includes(q)) return true;
    return false;
  });
}

export function useFavorites() {
  const [favorites, setFavorites] = useState<Set<number>>(new Set());
  const [loaded, setLoaded] = useState(false);
  const duas = useDuas();

  useEffect(() => {
    AsyncStorage.getItem(FAVORITES_KEY).then(stored => {
      if (stored) {
        const ids: number[] = JSON.parse(stored);
        setFavorites(new Set(ids));
      }
      setLoaded(true);
    });
  }, []);

  const toggleFavorite = useCallback(async (id: number) => {
    setFavorites(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify([...next]));
      return next;
    });
  }, []);

  const isFavorite = useCallback((id: number) => favorites.has(id), [favorites]);

  const favoriteDuas = duas.filter(d => favorites.has(d.id));

  return { favorites, favoriteDuas, toggleFavorite, isFavorite, loaded };
}

export function getDuaById(id: number): Dua | undefined {
  return [...bundledDuas, ...customDuasCache].find(d => d.id === id);
}

export function getDuasByCategory(category: string): Dua[] {
  return [...bundledDuas, ...customDuasCache].filter(d => d.category === category);
}

export const CATEGORIES = [
  { key: 'alle', label: 'Alle' },
  { key: 'morgen', label: 'Morgen' },
  { key: 'aften', label: 'Aften' },
  { key: 'mad', label: 'Mad & drikke' },
  { key: 'rejse', label: 'Rejse' },
  { key: 'sove', label: 'Sove' },
  { key: 'vågne', label: 'Vågne' },
  { key: 'beskyttelse', label: 'Beskyttelse' },
  { key: 'tilgivelse', label: 'Tilgivelse' },
  { key: 'generel', label: 'Generel' },
] as const;
