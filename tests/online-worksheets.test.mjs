import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {onlineWorksheets,onlineWorksheetResources,expandedWorksheets,legacyWorksheets} from '../src/data/onlineWorksheets.js';
import {isCorrect,answered,scoreWorksheet,loadWorksheetBook,saveWorksheet,validDraft} from '../src/utils/worksheetProgress.js';

test('90 full worksheets provide 5, 8 or 10 questions at all three difficulties in each existing grade',()=>{
  assert.equal(onlineWorksheets.length,130);assert.equal(new Set(onlineWorksheets.map(w=>w.id)).size,130);
  assert.equal(expandedWorksheets.length,90);assert.equal(legacyWorksheets.length,40);
  assert.equal(expandedWorksheets.reduce((n,w)=>n+w.questions.length,0),690);
  assert.equal(onlineWorksheets.reduce((n,w)=>n+w.questions.length,0),810);
  for(let grade=1;grade<=5;grade++){
    const rows=expandedWorksheets.filter(w=>w.gradeLevel===grade);assert.equal(rows.length,18);
    for(const [difficulty,count] of [['Easy',5],['Medium',8],['Hard',10]]){
      const band=rows.filter(w=>w.difficulty===difficulty);assert.equal(band.length,6);
      assert.ok(band.every(w=>w.questions.length===count));
      for(const subject of ['Mathematics','English','Science'])assert.equal(band.filter(w=>w.subject===subject).length,2);
    }
  }
  assert.deepEqual(new Set(onlineWorksheets.flatMap(w=>w.questions.map(q=>q.type))),new Set(['number','text','match','order','choice']));
  for(const w of onlineWorksheets){
    assert.equal(new Set(w.questions.map(q=>q.id)).size,w.questions.length);
    for(const q of w.questions){
      assert.ok(q.prompt);assert.ok(q.explanation);assert.ok(isCorrect(q,q.answer),`${w.id}: ${q.prompt}`);
      if(q.options&&q.type!=='order'){assert.ok(q.options.includes(q.answer));assert.equal(new Set(q.options).size,q.options.length);}
      if(q.type==='order')assert.deepEqual([...q.options].sort(),[...q.answer].sort());
    }
  }
  assert.equal(onlineWorksheetResources.length,130);assert.ok(onlineWorksheetResources.every(r=>r.isOnline&&!r.offlineAvailable&&r.href.startsWith('/worksheets?sheet=')));
});

test('every original worksheet ID, version, question, answer, passage and link remains byte-for-byte equivalent',async()=>{
  const original=JSON.parse(await readFile(new URL('./fixtures/worksheet-original-v1.json',import.meta.url),'utf8'));
  assert.deepEqual(legacyWorksheets,original);
  for(const old of original)assert.deepEqual(onlineWorksheets.find(w=>w.id===old.id),old);
});

test('new maths content has independently checked answers and avoids duplicated prompts within a sheet',()=>{
  const first=(grade,kind,difficulty)=>expandedWorksheets.find(w=>w.id===`online-g${grade}-${kind}-${difficulty}`).questions[0];
  for(const [grade,difficulty,expected] of [[1,'easy',3],[1,'medium',8],[1,'hard',8],[2,'easy',32],[2,'medium',45],[2,'hard',32],[3,'easy',12],[3,'medium',374],[3,'hard',43],[4,'easy',3.5],[4,'medium',5.13],[4,'hard',5],[5,'easy',10],[5,'medium',7.2],[5,'hard',176]]){
    assert.equal(Number(first(grade,'number-lab',difficulty).answer),expected,`Grade ${grade} ${difficulty}`);
  }
  assert.equal(Number(first(5,'island-reasoning','hard').answer),195);
  for(const w of expandedWorksheets.filter(w=>w.subject==='Mathematics'))assert.equal(new Set(w.questions.map(q=>q.prompt)).size,w.questions.length,w.id);
});

test('every generated number-lab calculation agrees with a separate prompt evaluator',()=>{
  const apply=(a,op,b)=>op==='+'?a+b:op==='−'?a-b:op==='×'?a*b:a/b;
  for(const w of expandedWorksheets.filter(w=>w.format==='Number answers'))for(const q of w.questions){
    let expected,m;
    if((m=q.prompt.match(/^([\d.]+) ([+−×÷]) ([\d.]+)(?: ([+−×÷]) ([\d.]+))? = \?$/))){
      const [,a,op,b,next,c]=m;
      expected=next?((op==='+'||op==='−')&&(next==='×'||next==='÷')?apply(Number(a),op,apply(Number(b),next,Number(c))):apply(apply(Number(a),op,Number(b)),next,Number(c))):apply(Number(a),op,Number(b));
    }else if((m=q.prompt.match(/___ \+ (\d+) = (\d+)$/)))expected=Number(m[2])-Number(m[1]);
    else if((m=q.prompt.match(/^(\d+)% of (\d+) = \?$/)))expected=Number(m[1])*Number(m[2])/100;
    else if((m=q.prompt.match(/^Three quarters of (\d+) = \?$/)))expected=Number(m[1])*3/4;
    else if((m=q.prompt.match(/^(Increase|Decrease) (\d+) by (\d+)%/)))expected=Number(m[2])+(m[1]==='Increase'?1:-1)*Number(m[2])*Number(m[3])/100;
    else assert.fail(`No independent check for ${q.prompt}`);
    assert.ok(Math.abs(Number(q.answer)-expected)<1e-8,`${w.id}: ${q.prompt}`);
  }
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
  const sheet=legacyWorksheets[0];let book=saveWorksheet(storage,'learner-a',{},sheet,{q1:'12'});
  assert.deepEqual(loadWorksheetBook(storage,'learner-a')[sheet.id].answers,{q1:'12'});assert.deepEqual(loadWorksheetBook(storage,'learner-b'),{});assert.ok(validDraft(sheet,book[sheet.id]));
  const answers=Object.fromEntries(sheet.questions.map(q=>[q.id,q.answer]));book=saveWorksheet(storage,'learner-a',book,sheet,answers,true);assert.equal(book[sheet.id].best,3);assert.equal(book[sheet.id].attempts,1);assert.equal(scoreWorksheet(sheet,answers),3);
  book=saveWorksheet(storage,'learner-a',book,sheet,{q1:'0'},false);assert.equal(book[sheet.id].best,3);assert.equal(book[sheet.id].checked,false);
  book=saveWorksheet(storage,'learner-a',book,sheet,{q1:'0'},true,false);assert.equal(book[sheet.id].attempts,1);
  assert.ok(!validDraft(sheet,{...book[sheet.id],version:99}));assert.ok(!validDraft(sheet,{version:1,answers:{q1:42}}));
});

test('adding new work preserves original completed scores and partial drafts for each learner',()=>{
  const values=new Map(),storage={getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v)};
  const completed={version:1,answers:{q1:'12',q2:'7',q3:'14'},checked:true,best:3,attempts:2,updatedAt:'2027-01-01T12:00:00.000Z'};
  const partial={version:1,answers:{q1:'swim'},checked:false,best:0,attempts:0,updatedAt:'2027-01-01T11:00:00.000Z'};
  const originalBook={'online-g1-numbers':completed,'online-g1-gaps':partial};
  storage.setItem('atollingo_worksheet_progress_v1:learner-a',JSON.stringify(originalBook));
  storage.setItem('atollingo_worksheet_progress_v1:learner-b',JSON.stringify({'online-g1-gaps':partial}));
  const book=loadWorksheetBook(storage,'learner-a');
  assert.ok(validDraft(legacyWorksheets[0],book['online-g1-numbers']));
  assert.equal(scoreWorksheet(legacyWorksheets[0],completed.answers),3);
  const next=saveWorksheet(storage,'learner-a',book,expandedWorksheets[0],{q1:'3'});
  assert.deepEqual(next['online-g1-numbers'],completed);assert.deepEqual(next['online-g1-gaps'],partial);
  assert.deepEqual(loadWorksheetBook(storage,'learner-b'),{'online-g1-gaps':partial});
  assert.deepEqual(loadWorksheetBook(storage,'learner-a')['online-g1-numbers'],completed);
});
test('storage failures are reported to the caller rather than claiming a save succeeded',()=>{
  assert.throws(()=>saveWorksheet({setItem(){throw Error('quota');}},'guest',{},onlineWorksheets[0],{q1:'12'}),/quota/);
  assert.throws(()=>loadWorksheetBook({getItem:()=>'{broken'},'guest'));
});
