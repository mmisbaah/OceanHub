'use client';
import { useEffect, useState } from 'react';
import { getProfile, getProfiles } from '../utils/unifiedProgressTracker';
import { getReadingSettings, DEFAULT_READING } from '../utils/appLinks';

// Active learner + all learners, kept in sync with storage and other tabs.
// Reads are wrapped so blocked storage shows the guest experience instead of crashing.
export function useLearners() {
  const [state, setState] = useState({ ready: false, active: null, profiles: [] });
  useEffect(() => {
    const refresh = () => {
      try {
        setState({ ready: true, active: getProfile(), profiles: getProfiles() });
      } catch {
        setState({ ready: true, active: null, profiles: [] });
      }
    };
    refresh();
    window.addEventListener('atollingo-change', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('atollingo-change', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);
  return state;
}

export function useReadingSettings() {
  const [settings, setSettings] = useState(DEFAULT_READING);
  useEffect(() => {
    const refresh = () => setSettings(getReadingSettings());
    refresh();
    window.addEventListener('atollingo-reading-change', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('atollingo-reading-change', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);
  return settings;
}

// The single learner dialog lives in the header. Anything else opens it with this.
export function openLearnerDialog() {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('atollingo-open-learner'));
}
