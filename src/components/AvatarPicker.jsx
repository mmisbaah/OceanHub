'use client';
import { useId } from 'react';
import { AVATARS } from '../data/avatars';

export default function AvatarPicker({ defaultValue = 'avatar-01' }) {
  const legendId = useId();
  return (
    <fieldset className="learner-avatar-picker" aria-labelledby={legendId}>
      <legend id={legendId}>Choose your avatar</legend>
      <div className="avatar-grid">
        {AVATARS.map(avatar => (
          <label key={avatar.id} className="avatar-option" style={{ '--ring': avatar.ring }} title={avatar.name}>
            <input type="radio" name="avatar" value={avatar.id} defaultChecked={avatar.id === defaultValue} aria-label={avatar.name} />
            <img src={`/assets/avatars/${avatar.id}.png`} alt={avatar.name} width="72" height="72" loading="lazy" decoding="async" />
          </label>
        ))}
      </div>
    </fieldset>
  );
}
