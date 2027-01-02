'use client';
import { useRef, useState } from 'react';
import { APPS, HUB_SECTIONS, appsInSection } from '../data/appCatalog';
import { buildAppUrl } from '../utils/appLinks';

// "Peek inside": a row of real screenshots per section. Tapping one opens a
// bigger view with a button into the app, so children can see where a card
// leads before they go.
export default function ScreenshotGallery({ learner = null, settings = null }) {
  const dialog = useRef(null);
  const [index, setIndex] = useState(0);
  const app = APPS[index];

  const open = id => { setIndex(APPS.findIndex(a => a.id === id)); dialog.current?.showModal(); };
  const step = by => setIndex(i => (i + by + APPS.length) % APPS.length);
  const scroll = (event, by) => {
    const row = event.currentTarget.closest('.peek-row').querySelector('.peek-track');
    const rtl = getComputedStyle(row).direction === 'rtl';
    row.scrollBy({ left: (rtl ? -by : by) * row.clientWidth * 0.8, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  const keys = event => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      const rtl = document.documentElement.dir === 'rtl';
      step((event.key === 'ArrowRight') !== rtl ? 1 : -1);
    }
  };

  return (
    <section id="peek-inside" className="hub-section peek" aria-labelledby="peek-title">
      <header className="hub-section-head">
        <span className="hub-section-emoji" aria-hidden="true">📸</span>
        <div>
          <h2 id="peek-title">Peek inside</h2>
          <p>See what each app and game looks like before you open it.</p>
        </div>
      </header>

      {HUB_SECTIONS.map(section => (
        <div key={section.id} className="peek-row">
          <div className="peek-row-head">
            <h3>{section.title}</h3>
            <div className="peek-arrows">
              <button type="button" onClick={e => scroll(e, -1)} aria-label={`Scroll ${section.short.toLowerCase()} screenshots back`}><span className="dir-arrow" aria-hidden="true">←</span></button>
              <button type="button" onClick={e => scroll(e, 1)} aria-label={`Scroll ${section.short.toLowerCase()} screenshots forward`}><span className="dir-arrow" aria-hidden="true">→</span></button>
            </div>
          </div>
          <ul className="peek-track">
            {appsInSection(section).map(item => (
              <li key={item.id} className={`subject-${item.subject}`}>
                <button type="button" className="peek-card" onClick={() => open(item.id)}>
                  <img src={item.shot} alt="" width="800" height="500" loading="lazy" decoding="async" />
                  <span className="peek-name"><img src={item.image} alt="" width="32" height="32" loading="lazy" decoding="async" /><span><span className="sr-only">Look inside </span>{item.name}</span></span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}

      <dialog ref={dialog} className={`peek-dialog subject-${app.subject}`} aria-labelledby="peek-dialog-title" onKeyDown={keys}>
        <div className="peek-dialog-head">
          <img src={app.image} alt="" width="48" height="48" />
          <h2 id="peek-dialog-title">{app.name}</h2>
          <button type="button" className="peek-close" onClick={() => dialog.current?.close()} aria-label="Close">✕</button>
        </div>
        <img className="peek-big" src={app.shot} alt={`${app.name}: ${app.shotAlt}`} width="800" height="500" />
        <p>{app.description}</p>
        <div className="peek-dialog-actions">
          <button type="button" onClick={() => step(-1)}><span className="dir-arrow" aria-hidden="true">←</span> Previous</button>
          <a className="primary" href={buildAppUrl(app.href, learner, settings)}>Open {app.name}</a>
          <button type="button" onClick={() => step(1)}>Next <span className="dir-arrow" aria-hidden="true">→</span></button>
        </div>
        <p className="sr-only" aria-live="polite">{app.name}, {index + 1} of {APPS.length}</p>
      </dialog>
    </section>
  );
}
