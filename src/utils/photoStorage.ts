// Persistent storage for Sister's Birthday Celebration (IndexedDB + localStorage + Dev File Sync for Export)
import { CelebrationConfig } from '../types';

const DB_NAME = 'SisterBirthdayCelebration';
const STORE_NAME = 'photos';
const DB_VERSION = 1;
const LOCAL_PHOTOS_KEY = 'sister_loaded_photos_v1';
const LOCAL_CONFIG_KEY = 'sister_celebration_config_v1';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB not supported'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// Compress high-res phone photos to optimal retina display size (max 1200px)
export async function optimizePhoto(fileOrDataUrl: File | string): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();

    img.onload = () => {
      const maxDim = 1200;
      let width = img.width;
      let height = img.height;

      if (width > maxDim || height > maxDim) {
        if (width > height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, width, height);
        const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.88);
        resolve(compressedDataUrl);
      } else {
        resolve(typeof fileOrDataUrl === 'string' ? fileOrDataUrl : img.src);
      }
    };

    img.onerror = () => {
      resolve(typeof fileOrDataUrl === 'string' ? fileOrDataUrl : '');
    };

    if (typeof fileOrDataUrl === 'string') {
      img.src = fileOrDataUrl;
    } else {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          img.src = reader.result;
        }
      };
      reader.readAsDataURL(fileOrDataUrl);
    }
  });
}

// Save all photos to IndexedDB, localStorage, and dev server bundle
export async function savePhotos(photosMap: Record<string, string>): Promise<boolean> {
  const cleanMap: Record<string, string> = {};
  for (const [k, v] of Object.entries(photosMap)) {
    if (v && v.startsWith('data:image')) {
      cleanMap[k] = v;
    }
  }

  try {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.clear();
    for (const [key, value] of Object.entries(cleanMap)) {
      store.put(value, key);
    }
  } catch (err) {
    console.warn('IndexedDB save warning:', err);
  }

  try {
    localStorage.setItem(LOCAL_PHOTOS_KEY, JSON.stringify(cleanMap));
  } catch (err) {
    console.warn('localStorage save warning (quota handled by IndexedDB):', err);
  }

  return syncCelebrationToServer({ photos: cleanMap });
}

// Save customized celebration text/config locally and to bundled project JSON
export async function saveCelebrationConfig(config: CelebrationConfig): Promise<boolean> {
  try {
    localStorage.setItem(LOCAL_CONFIG_KEY, JSON.stringify(config));
  } catch (err) {
    console.warn('Config localStorage warning:', err);
  }

  return syncCelebrationToServer({ config });
}

// Load saved celebration config (only in dev or if locally customized; bundled JSON is baseline)
export function loadSavedConfig(bundledDefault: CelebrationConfig): CelebrationConfig {
  try {
    const raw = localStorage.getItem(LOCAL_CONFIG_KEY);
    if (!raw) return bundledDefault;
    const parsed = JSON.parse(raw) as Partial<CelebrationConfig>;
    return {
      ...bundledDefault,
      ...parsed,
      companionMessages:
        Array.isArray(parsed.companionMessages) && parsed.companionMessages.length > 0
          ? parsed.companionMessages
          : bundledDefault.companionMessages,
      memories:
        Array.isArray(parsed.memories) && parsed.memories.length === bundledDefault.memories.length
          ? parsed.memories
          : bundledDefault.memories
    };
  } catch {
    return bundledDefault;
  }
}

// Sync photos and/or config to dev server middleware so they are embedded into project source files for export
export async function syncCelebrationToServer(payload: {
  photos?: Record<string, string>;
  config?: CelebrationConfig;
}): Promise<boolean> {
  try {
    const response = await fetch('/api/sync-celebration', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return response.ok;
  } catch {
    return false;
  }
}

// Load all saved photos from IndexedDB with localStorage fallback
export async function loadSavedPhotos(): Promise<Record<string, string>> {
  const result: Record<string, string> = {};

  try {
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);

    const keysReq = store.getAllKeys();
    const valsReq = store.getAll();

    await new Promise((resolve) => {
      tx.oncomplete = resolve;
      tx.onerror = resolve;
    });

    const keys = keysReq.result || [];
    const vals = valsReq.result || [];

    for (let i = 0; i < keys.length; i++) {
      const val = vals[i];
      if (typeof val === 'string' && val.startsWith('data:image')) {
        result[keys[i].toString()] = val;
      }
    }

    if (Object.keys(result).length > 0) {
      return result;
    }
  } catch (err) {
    console.warn('IndexedDB load fallback:', err);
  }

  try {
    const raw = localStorage.getItem(LOCAL_PHOTOS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, string>;
      return { ...parsed, ...result };
    }
  } catch {
    // ignore
  }

  return result;
}
