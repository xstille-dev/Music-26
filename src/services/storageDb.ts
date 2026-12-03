import {
  AppLanguage,
  GlassThemeMode,
  LyricLine,
  Playlist,
  SortOrder,
} from '../types/music';

const DB_NAME = 'music26_offline_db';
const DB_VERSION = 1;

export interface StoredBrowserTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  durationMs: number;
  dateAdded: number;
  fileBlob: Blob;
  artBlob?: Blob;
  embeddedLyrics?: string;
}

export interface CachedLyricsEntry {
  cacheKey: string;
  lines: LyricLine[];
  source: 'synced' | 'embedded' | 'plain';
  updatedAt: number;
}

export interface PersistedPreferences {
  language: AppLanguage;
  glassTheme: GlassThemeMode;
  sortOrder: SortOrder;
  tilt8DEnabled: boolean;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('browser_tracks')) {
        db.createObjectStore('browser_tracks', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('lyrics_cache')) {
        db.createObjectStore('lyrics_cache', { keyPath: 'cacheKey' });
      }
      if (!db.objectStoreNames.contains('app_kv')) {
        db.createObjectStore('app_kv');
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveBrowserTracks(tracks: StoredBrowserTrack[]): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('browser_tracks', 'readwrite');
    const store = tx.objectStore('browser_tracks');
    tracks.forEach((t) => store.put(t));
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function loadBrowserTracks(): Promise<StoredBrowserTrack[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('browser_tracks', 'readonly');
    const req = tx.objectStore('browser_tracks').getAll();
    req.onsuccess = () => resolve((req.result as StoredBrowserTrack[]) ?? []);
    req.onerror = () => reject(req.error);
  });
}

export async function clearBrowserTracks(): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('browser_tracks', 'readwrite');
    tx.objectStore('browser_tracks').clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getCachedLyrics(cacheKey: string): Promise<CachedLyricsEntry | null> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('lyrics_cache', 'readonly');
    const req = tx.objectStore('lyrics_cache').get(cacheKey);
    req.onsuccess = () => resolve((req.result as CachedLyricsEntry) ?? null);
    req.onerror = () => reject(req.error);
  });
}

export async function setCachedLyrics(entry: CachedLyricsEntry): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('lyrics_cache', 'readwrite');
    tx.objectStore('lyrics_cache').put(entry);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function getKv<T>(key: string, fallback: T): Promise<T> {
  try {
    const db = await openDb();
    return await new Promise((resolve) => {
      const tx = db.transaction('app_kv', 'readonly');
      const req = tx.objectStore('app_kv').get(key);
      req.onsuccess = () => resolve(req.result !== undefined ? (req.result as T) : fallback);
      req.onerror = () => resolve(fallback);
    });
  } catch {
    return fallback;
  }
}

async function setKv<T>(key: string, value: T): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve) => {
      const tx = db.transaction('app_kv', 'readwrite');
      tx.objectStore('app_kv').put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export const loadFavorites = () => getKv<string[]>('favorites', []);
export const saveFavorites = (ids: string[]) => setKv('favorites', ids);

export const loadPlaylists = () => getKv<Playlist[]>('playlists', []);
export const savePlaylists = (pls: Playlist[]) => setKv('playlists', pls);

export const loadPreferences = () =>
  getKv<PersistedPreferences>('preferences', {
    language: 'TJ',
    glassTheme: 'LIQUID_DARK',
    sortOrder: 'TITLE',
    tilt8DEnabled: true,
  });

export const savePreferences = (prefs: PersistedPreferences) => setKv('preferences', prefs);
