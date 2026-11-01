export function answerStep(answer){return Number.isInteger(answer)?1:Number.isInteger(answer*10)?.1:.01;}
export function estimateTolerance(answer){const step=answerStep(answer);return Math.max(step,Math.round(Math.abs(answer)*.1/step)*step);}
export function scoreAnswer(q,value){
  if(typeof value!=='number'||!Number.isFinite(value))return false;
  if(q.scoring?.mode==='estimate')return Math.abs(value-q.answer)<=q.scoring.tolerance+1e-8;
  return Math.abs(value-q.answer)<1e-8;
}
const entrySkills=new Set(['decimalMoney','unitPrice','change','discount','profit','budget','decimalAdd','decimalMultiply','equation','triangle','volume','scale','speed']);
const lineSkills=new Set(['place','skip','grow','distance']);
const tokenSkills=new Set(['count','add','subtract','missing','coins','basket','multiply','divide','share','ratio','equalParts']);
export function toolFor(skill,grade){
  if(entrySkills.has(skill))return 'entry';
  if(lineSkills.has(skill))return 'numberline';
  if(tokenSkills.has(skill))return 'tokens';
  return 'choices';
}
export function taskModel(q,m,index=0){
  const units=['coins','decimalMoney','unitPrice','change','discount','profit','budget','basket'].includes(m.skill)?'MVR':m.skill==='area'?'square metres':m.skill==='volume'?'cubic metres':['distance','scale','missingSide','perimeter'].includes(m.skill)?'metres':m.skill==='speed'?'km/h':['triangle','rightAngles'].includes(m.skill)?'degrees':'items';
  // Estimation is an explicit learning stage for suitable measures, not a mission-number gimmick.
  const estimate=m.game!=='coral'&&m.grade>=3&&['area','perimeter','distance','decimalMoney','budget'].includes(m.skill)&&index===0;
  const direct=m.game==='coral'&&m.skill==='area'?'reef-construction':m.game==='bubble'&&m.skill==='count'?'collection':null;
  return {objective:m.skill,units,interaction:direct||(estimate?'estimate':toolFor(m.skill,m.grade)),followUp:m.game==='treasure'?'bearing-choice':m.game==='turtle'?'plan-passage':null,scoring:{mode:'exact'},estimate:estimate?{tolerance:estimateTolerance(q.answer)}:null,operands:q.operands||[],constraints:{min:0},hintStages:hintStages(m.skill),worldOutcome:m.brief?.outcome};
}
export function hintStages(skill){
  if(['subtract','change','budget','profit','missing'].includes(skill))return ['Think about the part you know and the part you still need.','Draw the whole amount and cross out, or separate, the known part.'];
  if(['multiply','divide','share','basket','coins','unitPrice','ratio'].includes(skill))return ['Think in equal groups. What does one group represent?','Make one group first. Repeat it, or share the whole into equally sized groups.'];
  if(['sides','corners','symmetry','area','perimeter','triangle','missingSide','volume'].includes(skill))return ['Which feature of the shape are you measuring or counting?','Trace the boundary for perimeter, cover the surface for area, or mark each feature once.'];
  if(['fraction','percent','discount'].includes(skill))return ['Start with the whole. Which part of it is needed?','Split the whole into equal parts before finding the requested share.'];
  if(['place','decimalAdd','decimalMoney','decimalMultiply'].includes(skill))return ['Check the value of each digit and keep the units consistent.','Line up equal place values. Keep rufiyaa and laari, or whole units and parts, separate.'];
  if(['skip','grow','equation'].includes(skill))return ['Look for the rule connecting the quantities.','Test the same rule at each step, then use it for the missing quantity.'];
  return ['What does the question ask you to find?','Show each quantity with counters or a drawing, then work through one change at a time.'];
}
export function diagnose(q,value){
  if(q.scoring?.mode==='estimate')return 'That estimate is outside the stated range. Use the scale and try a closer approximation.';
  const [a,b]=q.model?.operands||[];
  if(Number.isFinite(a)&&Number.isFinite(b)){
    if(['multiply','basket','coins'].includes(q.skill)&&value===a+b)return 'You added the group size and the number of groups. This task needs equal groups.';
    if(['subtract','change','budget'].includes(q.skill)&&value===a+b)return 'You joined the amounts. This task asks for what remains or what comes back.';
  }
  if(q.model?.units==='MVR'&&Math.abs(value/100-q.answer)<1e-8)return 'Check the money units: 100 laari make one rufiyaa.';
  return q.model?.hintStages?.[0]||hintStages(q.skill)[0];
}
