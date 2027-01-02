'use client';
import { SubjectShape } from './AppIcon';
import { SUBJECTS, CONTENT_TYPES, gradeLabel } from '../data/appCatalog';
import { recordLastApp } from '../utils/appLinks';

// The one template every app card uses. The whole card is the link.
export default function AppCard({ app, href, studentId }) {
  const subject = SUBJECTS[app.subject];
  const remember = () => recordLastApp(studentId, app.id);
  return (
    <a className={`app-card subject-${app.subject}`} href={href} onClick={remember} onAuxClick={remember}>
      <span className="app-tile"><img src={app.image} alt="" width="84" height="84" loading="lazy" decoding="async" /></span>
      <span className="app-body">
        <span className="app-title">{app.name}</span>
        <span className="app-badges">
          <span className="badge badge-subject"><SubjectShape shape={subject.shape} />{subject.label}</span>
          <span className="badge badge-type">{CONTENT_TYPES[app.type]}</span>
          <span className="badge badge-grade">{gradeLabel(app.id)}</span>
        </span>
        <span className="app-description">{app.description}</span>
        <span className="app-open">Open app <span className="dir-arrow" aria-hidden="true">→</span></span>
      </span>
    </a>
  );
}
