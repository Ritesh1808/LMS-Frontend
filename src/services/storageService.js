import { INITIAL_SEED_DATA } from '../data/seedData';

export const DB_STORAGE_KEY = 'cdac_lms_db_v1';

function cloneSeed() {
  return JSON.parse(JSON.stringify(INITIAL_SEED_DATA));
}

export function loadDatabase() {
  try {
    const raw = localStorage.getItem(DB_STORAGE_KEY);
    if (!raw) {
      const initial = cloneSeed();
      localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.users) || !Array.isArray(parsed.courses)) {
      const fallback = cloneSeed();
      localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(fallback));
      return fallback;
    }
    return parsed;
  } catch {
    const fallback = cloneSeed();
    localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(fallback));
    return fallback;
  }
}

export function saveDatabase(db) {
  localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(db));
  return db;
}

export function resetDatabase() {
  const initial = cloneSeed();
  localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(initial));
  return initial;
}

export function generateId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}
