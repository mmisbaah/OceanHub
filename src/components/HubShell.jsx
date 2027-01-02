'use client';
import { useEffect, useState } from 'react';
import ProfileSwitcher from './ProfileSwitcher';
import SettingsDrawer from './SettingsDrawer';
import { startPersonalStorage } from '../utils/personalStorage';
import { applyReadingSettings, getReadingSettings, storageAvailable } from '../utils/appLinks';
import './hub.css';

export default function HubShell({ children }) {
  const [canSave, setCanSave] = useState(true);
  useEffect(() => {
    setCanSave(storageAvailable());
    const apply = () => applyReadingSettings(getReadingSettings());
    apply();
    try { startPersonalStorage(); } catch { /* optional cloud sync; the hub works without it */ }
    window.addEventListener('atollingo-reading-change', apply);
    window.addEventListener('storage', apply);
    return () => {
      window.removeEventListener('atollingo-reading-change', apply);
      window.removeEventListener('storage', apply);
    };
  }, []);

  return (
    <>
      <a className="skip-link" href="#main">Skip to learning</a>
      <header className="hub-header">
        <a className="hub-brand" href="/">
          <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false"><circle cx="16" cy="16" r="15" fill="#0e7490"/><path d="M5 20c3-2 6-2 9 0s6 2 9 0 4-2 4-2" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round"/><path d="M13 17c1-4 4-6 7-5M18 17V9M18 9c-3-2-6-1-7 1M18 9c3-2 6-1 7 1" fill="none" stroke="#ffe08a" strokeWidth="2" strokeLinecap="round"/></svg>
          <span>Atollingo</span>
        </a>
        <nav aria-label="Main navigation" className="kid-nav">
          <a href="/">My learning</a>
          <a href="/library">Library</a>
        </nav>
        <div className="header-tools">
          <ProfileSwitcher />
          <SettingsDrawer />
        </div>
      </header>
      <main id="main" className="hub-main">
        {!canSave && <p className="notice" role="status">This browser is not saving progress right now (private mode or storage is blocked). Everything still works, but it will be gone when you close this page. A grown-up can export a backup from Grown-ups.</p>}
        {children}
      </main>
      <footer className="hub-footer">
        <p>Made for curious island minds.</p>
        <nav aria-label="Grown-ups">
          <a href="/parent">For parents</a>
          <a href="/teacher">For teachers</a>
          <a href="/worksheets">Online worksheets</a>
          <a href="/worksheets/my">My Worksheets</a>
          <a href="/about-our-content">Our content &amp; privacy</a>
          <a href="/#apps">Explore all apps</a>
        </nav>
      </footer>
    </>
  );
}
