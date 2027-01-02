// Cross-app helpers. Each Atollingo app runs on its own origin, so
// localStorage is not shared; the learner context travels in the link instead.
import { appById } from '../data/appCatalog.js';

export const READING_KEY = 'atollingo_accessibility';
export const TEXT_SIZES = [16, 18, 20, 24, 32]; // 100%–200%
export const DEFAULT_READING = { size: 16, contrast: false, direction: 'ltr' };

// Storage access that never throws: private browsing, blocked cookies or a
// full quota fall back to defaults instead of crashing the page.
export function safeRead(key, fallback) {
  try {
    const raw = globalThis.localStorage?.getItem(key);
    if (raw == null) return fallback;
    return JSON.parse(raw) ?? fallback;
  } catch {
    return fallback;
  }
}

export function safeWrite(key, value) {
  try {
    globalThis.localStorage?.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function validReading(s) {
  return !!s && TEXT_SIZES.includes(s.size) && typeof s.contrast === 'boolean' && ['ltr', 'rtl'].includes(s.direction);
}

export function getReadingSettings() {
  const s = safeRead(READING_KEY, null);
  return validReading(s) ? s : { ...DEFAULT_READING };
}

export function applyReadingSettings(s) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.style.setProperty('--base-size', `${s.size}px`);
  root.classList.toggle('high-contrast', !!s.contrast);
  root.dir = s.direction;
}

export function saveReadingSettings(s) {
  applyReadingSettings(s);
  const saved = safeWrite(READING_KEY, s);
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('atollingo-reading-change'));
  return saved;
}

export const textPercent = size => Math.round((size / 16) * 100);

/**
 * Append the active learner and reading settings to an outbound app link.
 * Empty or default values are left out so links stay clean, and every
 * value is URL-encoded by URLSearchParams.
 */
export function buildAppUrl(baseUrl, activeLearner, readingSettings) {
  let url;
  try {
    url = new URL(baseUrl);
  } catch {
    return baseUrl;
  }
  const set = (key, value) => {
    if (value === undefined || value === null || value === '') return;
    url.searchParams.set(key, String(value));
  };
  if (activeLearner) {
    set('name', String(activeLearner.displayName || '').trim().slice(0, 40));
    if (Number.isInteger(activeLearner.grade)) set('grade', activeLearner.grade);
    if (activeLearner.difficulty) set('level', String(activeLearner.difficulty).toLowerCase());
  }
  if (readingSettings) {
    if (readingSettings.direction === 'rtl') set('dir', 'rtl');
    if (TEXT_SIZES.includes(readingSettings.size) && readingSettings.size !== 16) set('text', textPercent(readingSettings.size));
    if (readingSettings.contrast) set('contrast', 1);
  }
  url.searchParams.set('source', 'atollingo');
  return url.toString();
}

// Last launched app, stored per learner (or guest).
const lastAppKey = studentId => `atollingo_last_app_${studentId || 'guest'}`;

export function recordLastApp(studentId, appId) {
  if (!appById(appId)) return false;
  return safeWrite(lastAppKey(studentId), { appId, at: new Date().toISOString() });
}

export function getLastApp(studentId) {
  const saved = safeRead(lastAppKey(studentId), null);
  return saved && appById(saved.appId) ? { app: appById(saved.appId), at: saved.at } : null;
}

// True when this browser lets the hub keep data between visits.
export function storageAvailable() {
  try {
    const key = '__atollingo_probe__';
    globalThis.localStorage.setItem(key, '1');
    globalThis.localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}
