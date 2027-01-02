'use client';
import { useId } from 'react';
import AppCard from './AppCard';
import { SubjectShape } from './AppIcon';
import ScreenshotGallery from './ScreenshotGallery';
import { HUB_SECTIONS, appsInSection, subjectGroups } from '../data/appCatalog';
import { buildAppUrl } from '../utils/appLinks';

// Home launcher: a short greeting, a jump bar, then one section per kind of
// adventure and a screenshot gallery. Links start plain (server render) and
// gain learner/settings params once the browser knows who is learning.
export default function AppIslands({ learner = null, settings = null }) {
  const titleId = useId();
  const cards = apps => (
    <div className="app-grid">
      {apps.map(app => (
        <AppCard key={app.id} app={app} studentId={learner?.studentId} href={buildAppUrl(app.href, learner, settings)} />
      ))}
    </div>
  );

  return (
    <div id="apps" className="island-launcher">
      <section className="island-welcome" aria-labelledby={titleId}>
        <div className="island-welcome-copy">
          {learner ? (
            <h1 id={titleId}>Hi, {learner.displayName}!<br /><em>Pick an adventure.</em></h1>
          ) : (
            <h1 id={titleId}>Little explorers.<br /><em>Big discoveries.</em></h1>
          )}
          <p>Tap a picture to start learning.</p>
        </div>
        <img className="island-greeter" src="/assets/apps/icons/oceanlearn.webp" alt="" width="120" height="120" />
      </section>

      <nav className="section-jump" aria-label="Jump to a section">
        {HUB_SECTIONS.map(section => (
          <a key={section.id} href={`#${section.id}`}><span aria-hidden="true">{section.emoji}</span> {section.short}</a>
        ))}
        <a href="#peek-inside"><span aria-hidden="true">📸</span> Screenshots</a>
      </nav>

      {HUB_SECTIONS.map(section => {
        const apps = appsInSection(section);
        return (
          <section key={section.id} id={section.id} className="hub-section" aria-labelledby={`${section.id}-title`}>
            <header className="hub-section-head">
              <span className="hub-section-emoji" aria-hidden="true">{section.emoji}</span>
              <div>
                <h2 id={`${section.id}-title`}>{section.title}</h2>
                <p>{section.blurb} <span className="hub-section-count">{apps.length} {apps.length === 1 ? 'app' : 'apps'}</span></p>
              </div>
            </header>
            {section.bySubject ? subjectGroups(apps).map(group => (
              <div key={group.id} className={`subject-group subject-${group.id}`}>
                <h3><SubjectShape shape={group.shape} /> {group.label}</h3>
                {cards(group.apps)}
              </div>
            )) : cards(apps)}
            {section.id === 'worksheets' && (
              <a className="hub-section-more" href="/worksheets">Or do a worksheet right here, on screen <span className="dir-arrow" aria-hidden="true">→</span></a>
            )}
          </section>
        );
      })}

      <ScreenshotGallery learner={learner} settings={settings} />
    </div>
  );
}
