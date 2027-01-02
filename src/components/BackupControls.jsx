'use client';
import { useId, useRef, useState } from 'react';
import { downloadText, exportProgressBackup, importProgressBackup, validateBackup, readLocal, encodeBackupCode, decodeBackupCode } from '../utils/unifiedProgressTracker';

// Export / import of all learner profiles, progress and reading settings.
// `compact` is used in the settings drawer; the full panel on /parent.
export default function BackupControls({ compact = false }) {
  const [pending, setPending] = useState(null);
  const [message, setMessage] = useState('');
  const [code, setCode] = useState('');
  const [pasted, setPasted] = useState('');
  const dialog = useRef(null);
  const ids = { title: useId(), file: useId(), code: useId(), paste: useId(), heading: useId() };

  function prepare(text) {
    const backup = validateBackup(text);
    setPending(text);
    setMessage(`Backup with ${backup.family.profiles.length} learner${backup.family.profiles.length === 1 ? '' : 's'} is ready to restore.`);
    dialog.current.showModal();
  }

  function download() {
    try {
      downloadText('atollingo-family-backup.json', exportProgressBackup());
      setMessage('Backup file downloaded. Keep it private.');
    } catch {
      setMessage('A backup could not be made. Your browser may be blocking site storage.');
    }
  }

  async function copyCode() {
    try {
      const next = encodeBackupCode(exportProgressBackup());
      setCode(next);
      try {
        await navigator.clipboard.writeText(next);
        setMessage('Backup code copied. Paste it somewhere private, such as a note to yourself.');
      } catch {
        setMessage('Select the code below and copy it.');
      }
    } catch {
      setMessage('A backup code could not be made. Your browser may be blocking site storage.');
    }
  }

  async function fromFile(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      if (file.size > 5_000_000) throw Error('Choose a file smaller than 5 MB.');
      prepare(await file.text());
    } catch (err) {
      setMessage(err.message);
    }
  }

  function fromPaste(e) {
    e.preventDefault();
    try { prepare(decodeBackupCode(pasted)); } catch (err) { setMessage(err.message); }
  }

  function restore() {
    try {
      importProgressBackup(pending);
      setMessage('Backup restored. A recovery copy of what was here before is saved in this browser.');
      setPasted('');
      setPending(null);
      dialog.current.close();
    } catch (err) {
      setMessage(err.message || 'The backup could not be restored. Allow site storage and try again.');
    }
  }

  function recovery() {
    const previous = readLocal('atollingo_pre_import_backup', null);
    if (previous) downloadText('atollingo-before-restore.json', JSON.stringify(previous, null, 2));
    else setMessage('No earlier restore recovery copy is saved on this device.');
  }

  const Heading = compact ? 'h3' : 'h2';
  return (
    <section className={compact ? 'backup-controls compact' : 'panel backup-controls'} aria-labelledby={ids.heading}>
      <Heading id={ids.heading}>Back up learner profiles</Heading>
      <p>Save every learner, their progress and reading settings, so clearing browser data never wipes them for good. Keep backups private.</p>
      <div className="row">
        <button type="button" onClick={download}>Export profiles (file)</button>
        <button type="button" onClick={copyCode}>Copy backup code</button>
      </div>
      {code && (
        <>
          <label htmlFor={ids.code}>Your backup code</label>
          <textarea id={ids.code} readOnly rows={3} value={code} onFocus={e => e.target.select()} className="backup-code" />
        </>
      )}
      <div className="import-area">
        <input id={ids.file} className="sr-only file-input" type="file" accept=".json,application/json" onChange={fromFile} />
        <label className="file-button" htmlFor={ids.file}>Import profiles (file)</label>
        <form onSubmit={fromPaste} className="paste-form">
          <label htmlFor={ids.paste}>Or paste a backup code</label>
          <textarea id={ids.paste} rows={2} value={pasted} onChange={e => setPasted(e.target.value)} placeholder="ATOLLINGO1:…" spellCheck={false} />
          <button type="submit" disabled={!pasted.trim()}>Check and restore code</button>
        </form>
      </div>
      {!compact && <button type="button" className="text-button" onClick={recovery}>Download pre-restore recovery copy</button>}
      <p role="status" className="muted">{message}</p>
      <dialog ref={dialog} aria-labelledby={ids.title}>
        <h2 id={ids.title}>Restore this backup?</h2>
        <p>This replaces the learners, progress and classes in this browser. A recovery copy of the current data is kept here first.</p>
        <div className="row">
          <button type="button" className="primary" onClick={restore}>Restore backup</button>
          <button type="button" onClick={() => { setPending(null); dialog.current.close(); }}>Cancel</button>
        </div>
      </dialog>
    </section>
  );
}
