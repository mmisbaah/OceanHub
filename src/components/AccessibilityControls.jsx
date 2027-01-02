'use client';
import { useId, useState } from 'react';
import { useReadingSettings } from './useHubState';
import { saveReadingSettings, TEXT_SIZES, DEFAULT_READING, textPercent } from '../utils/appLinks';

// Reading controls. Rendered inside the settings drawer; settings are applied
// site-wide by HubShell, so this component only edits them.
export default function AccessibilityControls() {
  const settings = useReadingSettings();
  const [message, setMessage] = useState('');
  const ids = { size: useId(), contrast: useId(), dir: useId() };

  function change(next) {
    setMessage(saveReadingSettings(next) ? '' : 'These choices apply now but could not be saved in this browser.');
  }

  return (
    <div className="reading-controls">
      <div className="control">
        <label htmlFor={ids.size}>Text size</label>
        <select id={ids.size} value={settings.size} onChange={e => change({ ...settings, size: Number(e.target.value) })}>
          {TEXT_SIZES.map(s => <option value={s} key={s}>{textPercent(s)}%</option>)}
        </select>
      </div>
      <div className="control control-check">
        <input id={ids.contrast} type="checkbox" checked={settings.contrast} onChange={e => change({ ...settings, contrast: e.target.checked })} />
        <label htmlFor={ids.contrast}>High contrast</label>
      </div>
      <div className="control">
        <label htmlFor={ids.dir}>Reading direction</label>
        <select id={ids.dir} value={settings.direction} onChange={e => change({ ...settings, direction: e.target.value })}>
          <option value="ltr">Left to right · English</option>
          <option value="rtl">Right to left · العربية · ދިވެހި</option>
        </select>
      </div>
      <button type="button" onClick={() => change({ ...DEFAULT_READING })}>Reset reading settings</button>
      {message && <p role="status">{message}</p>}
    </div>
  );
}
