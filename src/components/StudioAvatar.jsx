export default function StudioAvatar({id='avatar-01',pose='default',className,alt='Your learner avatar'}){
  const safeId=/^avatar-(0[1-9]|1[0-8])$/.test(id)?id:'avatar-01';
  const safePose=['default','thinking','celebrating','encouraging'].includes(pose)?pose:'default';
  return <picture><source type="image/webp" srcSet={`/assets/studio/avatars/${safeId}/${safePose}.webp`}/><img className={className} src={`/assets/studio/avatars/${safeId}/${safePose}.png`} alt={alt} width="128" height="128" decoding="async"/></picture>;
}
