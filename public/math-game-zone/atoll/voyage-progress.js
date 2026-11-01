import {missions} from './missions.js';
export const islandGuides={bubble:{name:'Aisha',role:'harbor guide',greeting:'Let’s prepare a helpful delivery for the island.'},coral:{name:'Rifa',role:'reef gardener',greeting:'Let’s build and check something for the reef.'},market:{name:'Hassan',role:'shopkeeper',greeting:'Let’s prepare an order that the village can use.'},treasure:{name:'Nashwa',role:'chart keeper',greeting:'Let’s use the clues to make a sound plan.'},turtle:{name:'Ibrahim',role:'sanctuary ranger',greeting:'Let’s prepare a safe plan for the sanctuary.'}};
export function nextVoyage(state){
  const all=['bubble','coral','market','treasure','turtle'].flatMap(g=>missions(g,state.grade||1));
  const unfinished=all.filter(m=>!state.missions?.[m.id]?.completed);
  const interrupted=unfinished.map(m=>({m,time:Math.max(0,...(state.attempts?.[m.id]||[]).filter(a=>a.status==='interrupted').map(a=>a.time||0))})).sort((a,b)=>b.time-a.time)[0];
  if(interrupted?.time)return {mission:interrupted.m,reason:'Return to your unfinished project. This starts a fresh attempt.'};
  const needsPractice=new Set(all.filter(m=>{const e=state.missions?.[m.id];return e&&(!e.lastAttempt?.firstAttemptCorrect||e.lastAttempt?.hintsUsed>0);}).map(m=>m.skill));
  const practice=unfinished.find(m=>needsPractice.has(m.skill));if(practice)return {mission:practice,reason:'A different project to practise a skill you used help with.'};
  const next=unfinished.find(m=>m.game==='market'&&m.number===1)||unfinished[0];
  return {mission:next||all.find(m=>state.missions?.[m.id]?.tier!=='mastered')||all[0],reason:next?'Your next unfinished village project.':'Revisit a project and check your understanding.'};
}
export function skillProgress(state){
  const groups=new Map();for(const game of ['bubble','coral','market','treasure','turtle'])for(const m of missions(game,state.grade||1)){
    const record=state.missions?.[m.id];if(!record)continue;
    const s=groups.get(m.skill)||{skill:m.skill,label:m.skillLabel,completed:0,firstPass:0,withHelp:0};s.completed++;if(record.tier==='mastered')s.firstPass++;else s.withHelp++;groups.set(m.skill,s);
  }return [...groups.values()].sort((a,b)=>b.withHelp-a.withHelp||a.skill.localeCompare(b.skill));
}
