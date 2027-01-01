import test from 'node:test';
import assert from 'node:assert/strict';
import {onlineWorksheets,onlineWorksheetResources} from '../src/data/onlineWorksheets.js';
import {isCorrect,answered,scoreWorksheet,loadWorksheetBook,saveWorksheet,validDraft} from '../src/utils/worksheetProgress.js';

test('40 distinct worksheets span the existing five grades, with 120 answerable questions',()=>{
  assert.equal(onlineWorksheets.length,40);assert.equal(new Set(onlineWorksheets.map(w=>w.id)).size,40);
  assert.equal(onlineWorksheets.reduce((n,w)=>n+w.questions.length,0),120);
  for(let grade=1;grade<=5;grade++){const rows=onlineWorksheets.filter(w=>w.gradeLevel===grade);assert.equal(rows.length,8);assert.deepEqual(new Set(rows.map(w=>w.subject)),new Set(['Mathematics','English','Science']));}
  assert.deepEqual(new Set(onlineWorksheets.flatMap(w=>w.questions.map(q=>q.type))),new Set(['number','text','match','order','choice']));
  for(const w of onlineWorksheets){assert.equal(new Set(w.questions.map(q=>q.id)).size,w.questions.length);for(const q of w.questions){assert.ok(q.prompt);assert.ok(q.explanation);assert.ok(isCorrect(q,q.answer));if(q.options&&q.type!=='order'){assert.ok(q.options.includes(q.answer));assert.equal(new Set(q.options).size,q.options.length);}}}
  assert.equal(onlineWorksheetResources.length,40);assert.ok(onlineWorksheetResources.every(r=>r.isOnline&&!r.offlineAvailable&&r.href.startsWith('/worksheets?sheet=')));
});
test('number checking rejects partial numbers, blank values and coerced numeric syntax',()=>{
  const q={type:'number',answer:'12'};for(const v of ['12abc','',' ','0xC','1.2e1','12,0'])assert.equal(isCorrect(q,v),false,v);
  for(const v of ['12','12.0',' 12 ','+12'])assert.equal(isCorrect(q,v),true,v);
  assert.equal(isCorrect({type:'number',answer:'0.875'},'0.875'),true);
});
test('text accepts capitalisation, whitespace and typographic apostrophes; order checks every position',()=>{
  assert.ok(isCorrect({type:'text',answer:"they're"},' They’re '));assert.ok(isCorrect({type:'text',answer:'carbon dioxide'},'CARBON   DIOXIDE'));
  const q={type:'order',answer:['I','can','swim.']};assert.ok(isCorrect(q,['I','can','swim.']));assert.ok(!isCorrect(q,['can','I','swim.']));assert.ok(!answered(q,['I','','swim.']));assert.ok(!answered(q,['I']));assert.ok(answered(q,['I','can','swim.']));
});
test('drafts survive reload, stay separate per learner and preserve the best result through retries',()=>{
  const values=new Map();const storage={getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v)};
  const sheet=onlineWorksheets[0];let book=saveWorksheet(storage,'learner-a',{},sheet,{q1:'12'});
  assert.deepEqual(loadWorksheetBook(storage,'learner-a')[sheet.id].answers,{q1:'12'});assert.deepEqual(loadWorksheetBook(storage,'learner-b'),{});assert.ok(validDraft(sheet,book[sheet.id]));
  const answers=Object.fromEntries(sheet.questions.map(q=>[q.id,q.answer]));book=saveWorksheet(storage,'learner-a',book,sheet,answers,true);assert.equal(book[sheet.id].best,3);assert.equal(book[sheet.id].attempts,1);assert.equal(scoreWorksheet(sheet,answers),3);
  book=saveWorksheet(storage,'learner-a',book,sheet,{q1:'0'},false);assert.equal(book[sheet.id].best,3);assert.equal(book[sheet.id].checked,false);
  book=saveWorksheet(storage,'learner-a',book,sheet,{q1:'0'},true,false);assert.equal(book[sheet.id].attempts,1);
  assert.ok(!validDraft(sheet,{...book[sheet.id],version:99}));assert.ok(!validDraft(sheet,{version:1,answers:{q1:42}}));
});
test('storage failures are reported to the caller rather than claiming a save succeeded',()=>{
  assert.throws(()=>saveWorksheet({setItem(){throw Error('quota');}},'guest',{},onlineWorksheets[0],{q1:'12'}),/quota/);
  assert.throws(()=>loadWorksheetBook({getItem:()=>'{broken'},'guest'));
});
