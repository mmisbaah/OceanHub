'use client';
import { useEffect, useId, useRef, useState } from 'react';
import AvatarPicker from './AvatarPicker';
import { useLearners } from './useHubState';
import { saveProfile, switchProfile, GRADES } from '../utils/unifiedProgressTracker';
import { avatarFor } from '../data/avatars';

// Header learner switcher. This component owns the ONLY "add a learner" form
// on any page; other buttons open it through openLearnerDialog().
export default function ProfileSwitcher() {
  const { active, profiles } = useLearners();
  const [error, setError] = useState('');
  const dialog = useRef(null);
  const ids = { title: useId(), name: useId(), grade: useId(), challenge: useId(), select: useId() };
  const full = profiles.length >= 4;

  useEffect(() => {
    const open = () => {
      setError(full ? 'This browser already has four learners. Switch learner from the menu at the top.' : '');
      if (!dialog.current?.open) dialog.current?.showModal();
    };
    window.addEventListener('atollingo-open-learner', open);
    return () => window.removeEventListener('atollingo-open-learner', open);
  }, [full]);

  function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const d = new FormData(form);
    try {
      saveProfile({ displayName: String(d.get('name') || ''), grade: Number(d.get('grade')), difficulty: d.get('difficulty'), avatarId: d.get('avatar') });
      form.reset();
      setError('');
      dialog.current.close();
    } catch (err) {
      setError(err.message || 'Your profile could not be saved. Allow site storage and try again.');
    }
  }

  function change(id) {
    try { switchProfile(id); setError(''); } catch (err) { setError(err.message); }
  }

  const avatar = active ? avatarFor(active.avatarId) : null;

  return (
    <div className="learner-switcher">
      {active && (
        <img className="header-avatar" src={`/assets/avatars/${avatar.id}.png`} alt="" width="44" height="44" style={{ '--ring': avatar.ring }} />
      )}
      {profiles.length > 0 && (
        <>
          <label className="sr-only" htmlFor={ids.select}>Active learner</label>
          <select id={ids.select} className="learner-select" value={active?.studentId || ''} onChange={e => change(e.target.value)}>
            {!active && <option value="" disabled>Choose learner</option>}
            {profiles.map(p => <option value={p.studentId} key={p.studentId}>{p.displayName} · G{p.grade}</option>)}
          </select>
        </>
      )}
      <button type="button" className={profiles.length ? 'add-learner' : 'add-learner primary'} onClick={() => dialog.current.showModal()} disabled={full} title={full ? 'Four learners is the limit for one browser' : undefined}>
        <span aria-hidden="true">+</span> {profiles.length ? 'Learner' : <span><span className="wide-only">Create a </span>profile</span>}
      </button>
      <dialog ref={dialog} className="learner-dialog" aria-labelledby={ids.title} onClose={() => setError('')}>
        <h2 id={ids.title}>Add a learner</h2>
        <p>Up to four children can keep their own progress in this browser. No email needed.</p>
        <form onSubmit={submit} className="learner-form">
          <label htmlFor={ids.name}>Name or nickname</label>
          <input id={ids.name} name="name" required maxLength={40} autoComplete="nickname" />
          <div className="learner-form-row">
            <div>
              <label htmlFor={ids.grade}>Grade</label>
              <select id={ids.grade} name="grade" defaultValue="1">
                {GRADES.map(g => <option key={g} value={g}>Grade {g}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor={ids.challenge}>Challenge</label>
              <select id={ids.challenge} name="difficulty" defaultValue="Medium">
                {['Easy', 'Medium', 'Hard'].map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
          </div>
          <AvatarPicker />
          {error && <p role="alert">{error}</p>}
          <div className="row">
            <button className="primary" disabled={full}>Save learner</button>
            <button type="button" onClick={() => dialog.current.close()}>Cancel</button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
