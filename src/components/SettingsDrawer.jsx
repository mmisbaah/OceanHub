'use client';
import { useEffect, useId, useRef } from 'react';
import AccessibilityControls from './AccessibilityControls';
import BackupControls from './BackupControls';
import PersonalStorageLink from './PersonalStorageLink';

// Grown-up area: reading settings, parent/teacher spaces and backups,
// kept out of the children's main navigation.
export default function SettingsDrawer() {
  const dialog = useRef(null);
  const ids = { title: useId(), reading: useId(), places: useId() };
  // Clicking the dimmed backdrop closes the drawer (Escape already does, natively).
  useEffect(() => {
    const el = dialog.current;
    const onClick = e => { if (e.target === el) el.close(); };
    el.addEventListener('click', onClick);
    return () => el.removeEventListener('click', onClick);
  }, []);
  return (
    <>
      <button type="button" className="settings-button" onClick={() => dialog.current.showModal()} aria-haspopup="dialog">
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1 7 17M17 7l2.1-2.1"/></svg>
        <span className="settings-label">Grown-ups</span>
      </button>
      <dialog ref={dialog} className="settings-drawer" aria-labelledby={ids.title}>
        <div className="drawer-inner">
          <div className="drawer-head">
            <h2 id={ids.title}>Grown-ups &amp; settings</h2>
            <button type="button" className="drawer-close" onClick={() => dialog.current.close()} aria-label="Close settings">×</button>
          </div>
          <section aria-labelledby={ids.reading}>
            <h3 id={ids.reading}>Reading &amp; accessibility</h3>
            <AccessibilityControls />
          </section>
          <section aria-labelledby={ids.places}>
            <h3 id={ids.places}>For parents &amp; teachers</h3>
            <ul className="drawer-links">
              <li><a href="/parent">For parents</a></li>
              <li><a href="/teacher">For teachers</a></li>
              <li><a href="/worksheets">Online worksheets</a></li>
              <li><a href="/worksheets/my">My Worksheets · saved work</a></li>
              <li><a href="/diagnostic">Find a starting level</a></li>
              <li><PersonalStorageLink /></li>
              <li><a href="/about-our-content">Our content &amp; privacy</a></li>
            </ul>
          </section>
          <BackupControls compact />
        </div>
      </dialog>
    </>
  );
}
