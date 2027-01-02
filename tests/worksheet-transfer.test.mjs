import test from 'node:test';
import assert from 'node:assert/strict';
import {legacyWorksheets,expandedWorksheets} from '../src/data/onlineWorksheets.js';
import {WORKSHEET_KEY,saveWorksheet,loadWorksheetBook} from '../src/utils/worksheetProgress.js';
import {makeWorksheetTransfer,parseWorksheetTransfer,importWorksheetTransfer,mergeWorksheetBooks} from '../src/utils/worksheetTransfer.js';
const memory=()=>{const rows=new Map();return {rows,getItem:key=>rows.get(key)||null,setItem:(key,value)=>rows.set(key,value)};};
test('all original results and full worksheets transfer between devices without touching source or other students',()=>{
  const first=memory(),second=memory();let book={};
  for(const sheet of [...legacyWorksheets,...expandedWorksheets])book=saveWorksheet(first,'child-a',book,sheet,Object.fromEntries(sheet.questions.map(q=>[q.id,q.answer])),true,true);
  const source=first.getItem(WORKSHEET_KEY+':child-a'),raw=makeWorksheetTransfer(first,'child-a','Student A');
  second.setItem(WORKSHEET_KEY+':child-b',source);const copied=importWorksheetTransfer(second,'guest',raw);
  assert.deepEqual(copied,book);assert.deepEqual(loadWorksheetBook(second,'guest'),book);assert.equal(first.getItem(WORKSHEET_KEY+':child-a'),source);assert.equal(second.getItem(WORKSHEET_KEY+':child-b'),source);
  assert.equal(Object.keys(parseWorksheetTransfer(raw).book).length,130);
});
test('imports preserve best scores, latest attempts, unrelated work and original conflicting copies',()=>{
  const storage=memory(),sheet=legacyWorksheets[0],other=legacyWorksheets[1];
  const current={version:1,answers:{q1:'12',q2:'7',q3:'14'},checked:true,best:3,attempts:2,updatedAt:'2027-01-01T12:00:00.000Z'};
  const incoming={version:1,answers:{q1:'12'},checked:false,best:0,attempts:1,updatedAt:'2027-01-02T12:00:00.000Z'};
  storage.setItem(WORKSHEET_KEY+':guest',JSON.stringify({[sheet.id]:current,[other.id]:current}));
  const raw=JSON.stringify({kind:'atollingo-worksheet-transfer',version:1,learnerName:'Guest',exportedAt:incoming.updatedAt,book:{[sheet.id]:incoming}});
  const merged=importWorksheetTransfer(storage,'guest',raw);assert.deepEqual(merged[sheet.id].answers,incoming.answers);assert.equal(merged[sheet.id].best,3);assert.equal(merged[sheet.id].attempts,2);assert.deepEqual(merged[other.id],current);
  const recovery=JSON.parse([...storage.rows].find(([key])=>key.startsWith('atollingo_worksheet_transfer_recovery:'))[1]);assert.deepEqual(recovery.current[sheet.id],current);assert.deepEqual(recovery.incoming[sheet.id],incoming);
  assert.deepEqual(mergeWorksheetBooks(merged,merged),merged);
});
test('invalid and oversized backups do not alter saved work; a storage error does not claim success',()=>{
  const storage=memory();storage.setItem(WORKSHEET_KEY+':guest','{}');
  for(const raw of ['{','{}','x'.repeat(500001),JSON.stringify({kind:'atollingo-worksheet-transfer',version:1,learnerName:'A',exportedAt:new Date().toISOString(),book:{unknown:{}}})])assert.throws(()=>importWorksheetTransfer(storage,'guest',raw));
  assert.equal(storage.getItem(WORKSHEET_KEY+':guest'),'{}');
  const raw=makeWorksheetTransfer(storage,'guest');assert.throws(()=>importWorksheetTransfer({...storage,setItem(){throw Error('Storage full');}},'guest',raw),/Storage full/);
});
