// Names describe what each picture actually shows, so alt text stays truthful.
// IDs are unchanged, so saved profiles keep their avatar.
export const AVATARS = [
  { id: 'avatar-01', name: 'Pink Scarf Explorer', ring: '#f3b6d2' },
  { id: 'avatar-02', name: 'Bob-Hair Reader', ring: '#f7c7c2' },
  { id: 'avatar-03', name: 'Seashell Ponytail Scholar', ring: '#b9d8f5' },
  { id: 'avatar-04', name: 'Island Cap Navigator', ring: '#a9dcef' },
  { id: 'avatar-05', name: 'Coral Shirt Adventurer', ring: '#f6b8a6' },
  { id: 'avatar-06', name: 'Dolphin Cap Captain', ring: '#9fd3f2' },
  { id: 'avatar-07', name: 'Palm Green Climber', ring: '#b5e3c2' },
  { id: 'avatar-08', name: 'Coconut Headband Star', ring: '#f7de8f' },
  { id: 'avatar-09', name: 'Sandy Cap Storyteller', ring: '#e8d5b0' },
  { id: 'avatar-10', name: 'Sunshine Shirt Sprinter', ring: '#f8dc7a' },
  { id: 'avatar-11', name: 'Curly Cloud Thinker', ring: '#c9dcf7' },
  { id: 'avatar-12', name: 'Dolphin Cap Diver', ring: '#c5c3f2' },
  { id: 'avatar-13', name: 'Sunset Shirt Builder', ring: '#f5b3b8' },
  { id: 'avatar-14', name: 'Seashell Clip Artist', ring: '#9fdcd6' },
  { id: 'avatar-15', name: 'Lagoon Green Sailor', ring: '#b2e0be' },
  { id: 'avatar-16', name: 'Reef Red Inventor', ring: '#f4b6a2' },
  { id: 'avatar-17', name: 'Beach Sand Poet', ring: '#eadbc3' },
  { id: 'avatar-18', name: 'Blue Glasses Scientist', ring: '#b7d7f6' },
];

const LEGACY = { dilu_dolphin: 'avatar-06', tara_turtle: 'avatar-07', crabby: 'avatar-05' };

export function avatarFor(id) {
  const key = LEGACY[id] || id;
  return AVATARS.find(a => a.id === key) || AVATARS[0];
}
