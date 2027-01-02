'use client';
import { useId, useState } from 'react';
import AppCard from './AppCard';
import AppIcon from './AppIcon';
import { APP_FILTERS, appsForFilter } from '../data/appCatalog';
import { buildAppUrl } from '../utils/appLinks';

// Home launcher: short greeting, filter pills and the app grid.
// Links start plain (server render) and gain learner/settings params once
// the browser knows who is learning.
export default function AppIslands({ learner = null, settings = null }) {
  const [filter, setFilter] = useState('learn');
  const titleId = useId();
  const apps = appsForFilter(filter);
  const label = APP_FILTERS.find(f => f.id === filter).label;

  return (
    <section id="apps" className="island-launcher" aria-labelledby={titleId}>
      <div className="island-welcome">
        <div className="island-welcome-copy">
          {learner ? (
            <h1 id={titleId}>Hi, {learner.displayName}!<br /><em>Pick an adventure.</em></h1>
          ) : (
            <h1 id={titleId}>Little explorers.<br /><em>Big discoveries.</em></h1>
          )}
          <p>Tap a card to start learning.</p>
        </div>
        <img className="island-greeter" src="/assets/apps/english.png" alt="" width="120" height="120" />
      </div>

      <div className="adventure-filters" role="group" aria-label="Choose a type of adventure">
        {APP_FILTERS.map(f => (
          <button type="button" key={f.id} aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
            <AppIcon name={f.icon} className="pill-icon" /> {f.label}
          </button>
        ))}
      </div>
      <p className="adventure-count" role="status">
        {apps.length ? `${apps.length} ${apps.length === 1 ? 'adventure' : 'adventures'} · ${label}` : `No ${label.toLowerCase()} yet`}
      </p>

      {apps.length ? (
        <div className="app-grid" key={filter}>
          {apps.map(app => (
            <AppCard key={app.id} app={app} studentId={learner?.studentId} href={buildAppUrl(app.href, learner, settings)} />
          ))}
        </div>
      ) : (
        <div className="empty-adventures">
          <p><strong>Nothing here yet.</strong> New {label.toLowerCase()} are on their way.</p>
          <button type="button" onClick={() => setFilter('all')}>See all adventures</button>
        </div>
      )}
    </section>
  );
}
