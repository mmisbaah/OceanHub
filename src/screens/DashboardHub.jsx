'use client';
import { useEffect, useState } from 'react';
import AppIslands from '../components/AppIslands';
import HubShell from '../components/HubShell';
import ResumeBar from '../components/ResumeBar';
import WorksheetSpotlight from '../components/WorksheetSpotlight';
import { useReadingSettings, openLearnerDialog } from '../components/useHubState';
import { ContinueLearningCard, DailyPlanChecklist, SkillPracticePills, TeacherAssignmentCard, SubjectGoalNav } from '../components/DashboardCards';
import { getProfile, getProgress, readLocal, writeLocal, skillHref } from '../utils/unifiedProgressTracker';

const todayKey = id => `atollingo_daily_${id || 'guest'}_${new Date().toLocaleDateString('en-CA')}`;

export default function DashboardHub() {
  const [ready, setReady] = useState(false);
  const [profile, setProfile] = useState(null);
  const [progress, setProgress] = useState({ skills: {}, badges: [], stars: 0 });
  const [checked, setChecked] = useState([]);
  const [error, setError] = useState('');
  const [assignments, setAssignments] = useState([]);
  const settings = useReadingSettings();

  useEffect(() => {
    const refresh = () => {
      try {
        const p = getProfile();
        setProfile(p);
        setProgress(getProgress());
        setChecked(readLocal(todayKey(p?.studentId), []));
        setAssignments(readLocal('atollingo_assignments', []).filter(a => a.studentId === p?.studentId && !a.completed));
      } catch {
        setError('Your browser could not load saved learning. Allow site storage, then refresh.');
      }
      setReady(true);
    };
    refresh();
    window.addEventListener('atollingo-change', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('atollingo-change', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const weak = Object.entries(progress.skills || {}).filter(([, s]) => s.accuracy < 70).map(([id, s]) => ({ id, ...s }));
  const items = [
    { id: 'lesson', title: 'Discover a new English skill', detail: 'Learn · 8 minutes', href: '/learn' },
    assignments[0] ? { ...assignments[0], detail: 'Your assignment' } : { id: 'practice', title: 'Play with words', detail: 'Practise · 5 minutes', href: '/learn?mode=game' },
    { id: 'review', title: weak[0] ? `Review ${weak[0].title || weak[0].id}` : 'Read and review', detail: 'Review · 3 minutes', href: weak[0] ? skillHref(weak[0].id) : '/learn?mode=worksheet' },
  ];

  function toggle(id) {
    try {
      const next = checked.includes(id) ? checked.filter(x => x !== id) : [...checked, id];
      writeLocal(todayKey(profile.studentId), next);
      setChecked(next);
    } catch {
      setError('Your checklist could not be saved.');
    }
  }

  return (
    <HubShell>
      <ResumeBar learner={profile} settings={settings} />
      <AppIslands learner={profile} settings={settings} />
      {error && <p role="alert">{error}</p>}
      {!ready ? (
        <p role="status">Opening your learning lagoon…</p>
      ) : !profile ? (
        <section className="profile-callout">
          <img src="/assets/avatars/avatar-06.png" alt="" width="64" height="64" />
          <div>
            <h2>Want to save your stars and settings?</h2>
            <p>Make a profile in this browser. No email needed.</p>
          </div>
          <button type="button" className="primary" onClick={openLearnerDialog}><span aria-hidden="true">+</span> Create a profile</button>
        </section>
      ) : (
        <>
          <ContinueLearningCard profile={profile} progress={progress} />
          <div className="dashboard-grid">
            <DailyPlanChecklist items={items} checked={checked} onToggle={toggle} />
            <section className="panel reward-panel">
              <p className="eyebrow">EVERY STEP COUNTS</p>
              <h2><span aria-hidden="true">⭐</span> {progress.stars || 0} stars</h2>
              <div className="badges">{(progress.badges || []).slice(-3).map((b, i) => <span key={b.id || i}><span aria-hidden="true">🏅</span> {b.title || b}</span>)}</div>
              {!progress.badges?.length && <p>Your first badge is waiting. Complete a learning activity to begin.</p>}
              <a href="/diagnostic">Find my starting level <span className="dir-arrow" aria-hidden="true">→</span></a>
            </section>
            <SkillPracticePills skills={weak} />
            <TeacherAssignmentCard assignments={assignments} />
          </div>
          <SubjectGoalNav grade={profile.grade} />
        </>
      )}
      <WorksheetSpotlight />
    </HubShell>
  );
}
