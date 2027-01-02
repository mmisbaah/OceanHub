export const WORKSHEET_KEY='atollingo_worksheet_progress_v1';
const normal=value=>String(value??'').normalize('NFKC').trim().toLocaleLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g,' ');
export function isCorrect(question,value){
  if(question.type==='order')return Array.isArray(value)&&value.length===question.answer.length&&question.answer.every((word,i)=>word===value[i]);
  if(question.type==='number')return typeof value==='string'&&/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value.trim())&&Number(value)===Number(question.answer);
  return normal(value)===normal(question.answer);
}
export function answered(question,value){return question.type==='order'?Array.isArray(value)&&value.length===question.answer.length&&value.every(v=>typeof v==='string'&&v.length>0):typeof value==='string'&&value.trim().length>0;}
export function scoreWorksheet(sheet,answers){return sheet.questions.filter(q=>isCorrect(q,answers[q.id])).length;}
export function loadWorksheetBook(storage,learner){
  const raw=storage.getItem(`${WORKSHEET_KEY}:${learner}`);if(!raw)return {};
  const book=JSON.parse(raw);if(!book||Array.isArray(book)||typeof book!=='object')throw Error('Invalid saved worksheet data.');return book;
}
export function validDraft(sheet,draft){return draft?.version===sheet.version&&draft.answers&&typeof draft.answers==='object'&&!Array.isArray(draft.answers)&&sheet.questions.every(q=>{const a=draft.answers[q.id];return a===undefined||(q.type==='order'?Array.isArray(a)&&a.length<=q.answer.length&&a.every(v=>typeof v==='string'&&(v===''||q.options.includes(v))):typeof a==='string'&&a.length<=300);});}
export function saveWorksheet(storage,learner,book,sheet,answers,checked=false,countAttempt=checked){
  const previous=book[sheet.id];const correct=scoreWorksheet(sheet,answers);
  const draft={version:sheet.version,answers,checked,updatedAt:new Date().toISOString(),best:Math.max(previous?.best||0,checked?correct:0),attempts:(previous?.attempts||0)+(countAttempt?1:0)};
  const next={...book,[sheet.id]:draft};storage.setItem(`${WORKSHEET_KEY}:${learner}`,JSON.stringify(next));
  if(typeof window!=='undefined')window.dispatchEvent(new CustomEvent('atollingo-worksheet-saved',{detail:{learner}}));
  return next;
}
