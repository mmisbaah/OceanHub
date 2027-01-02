'use client';
import { useEffect, useState } from 'react';
import { buildAppUrl, getLastApp, recordLastApp } from '../utils/appLinks';

// "Welcome back — continue" banner for the active learner's last launched app.
export default function ResumeBar({ learner, settings }) {
  const [last, setLast] = useState(null);
  useEffect(() => {
    setLast(learner ? getLastApp(learner.studentId) : null);
  }, [learner]);
  if (!learner || !last) return null;
  const { app } = last;
  return (
    <a className={`resume-bar subject-${app.subject}`} href={buildAppUrl(app.href, learner, settings)} onClick={() => recordLastApp(learner.studentId, app.id)}>
      <span className="app-tile small"><img src={app.image} alt="" width="56" height="56" decoding="async" /></span>
      <span className="resume-text">
        <span className="resume-hello">Welcome back, {learner.displayName}</span>
        <span className="resume-action">Continue {app.name} <span className="dir-arrow" aria-hidden="true">→</span></span>
      </span>
    </a>
  );
}
