// Classic top-down movement: position and facing come from the same travel state.
// People keep upright four-direction poses; flying/swimming sprites use eight headings.
export function motionPhase(seconds,duration,offset=0,behavior='travel',type='person') {
  const t=((seconds+offset)%duration+duration)%duration/duration;
  const ground=type==='person'||type==='cat';
  const returning=ground||behavior==='perch-flight';
  if(!returning)return {progress:t,sign:1,moving:true};
  const resting=['deliver','explore-rest','perch-flight'].includes(behavior);
  const start=resting?.15:.04, end=resting?.45:.46, turn=resting?.65:.54, finish=.96;
  if(t<start)return {progress:0,sign:1,moving:false};
  if(t<end)return {progress:(t-start)/(end-start),sign:1,moving:true};
  if(t<turn)return {progress:1,sign:-1,moving:false};
  if(t<finish)return {progress:1-(t-turn)/(finish-turn),sign:-1,moving:true};
  return {progress:0,sign:1,moving:false};
}
export function facingFor(dx,dy,previous='south') {
  if(Math.hypot(dx,dy)<.00001)return previous;
  return Math.abs(dx)>Math.abs(dy)?dx>0?'east':'west':dy>0?'south':'north';
}
export function headingFor(dx,dy,previous=0) {
  if(Math.hypot(dx,dy)<.00001)return previous;
  return Math.round(Math.atan2(dy,dx)*180/Math.PI/45)*45;
}
export function trackPoint(track,progress) {
  const index=Math.max(0,Math.min(1,progress))*(track.length-1),lo=Math.floor(index),hi=Math.min(track.length-1,lo+1),f=index-lo;
  return {x:track[lo].x+(track[hi].x-track[lo].x)*f,y:track[lo].y+(track[hi].y-track[lo].y)*f};
}
export function actorPose(track,phase,previous={facing:'south',angle:0}) {
  const point=trackPoint(track,phase.progress);
  let near=trackPoint(track,Math.max(0,Math.min(1,phase.progress+phase.sign*.002)));
  let dx=near.x-point.x,dy=near.y-point.y;
  if(Math.hypot(dx,dy)<.00001){near=trackPoint(track,Math.max(0,Math.min(1,phase.progress-phase.sign*.002)));dx=point.x-near.x;dy=point.y-near.y;}
  return {...point,facing:facingFor(dx,dy,previous.facing),angle:headingFor(dx,dy,previous.angle),moving:phase.moving};
}
