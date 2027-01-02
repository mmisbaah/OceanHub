import {onlineWorksheets} from '../data/onlineWorksheets.js';
import {WORKSHEET_KEY,validDraft,loadWorksheetBook} from './worksheetProgress.js';

const sheets=new Map(onlineWorksheets.map(sheet=>[sheet.id,sheet]));
export const TRANSFER_LIMIT=500000;
export function validateWorksheetBook(book){
  if(!book||typeof book!=='object'||Array.isArray(book)||Object.keys(book).length>130)throw Error('This worksheet data is not supported.');
  for(const [id,draft] of Object.entries(book)){
    const sheet=sheets.get(id);
    if(!sheet||!validDraft(sheet,draft)||Object.keys(draft.answers).some(key=>!sheet.questions.some(q=>q.id===key))
      ||typeof draft.checked!=='boolean'||!Number.isFinite(Date.parse(draft.updatedAt))
      ||!Number.isInteger(draft.best)||draft.best<0||draft.best>sheet.questions.length
      ||!Number.isInteger(draft.attempts)||draft.attempts<0||draft.attempts>1000000)throw Error('This file contains an invalid saved worksheet.');
  }
  return book;
}
export function mergeWorksheetBooks(current,incoming){
  validateWorksheetBook(current);validateWorksheetBook(incoming);
  const merged={...current};
  for(const [id,draft] of Object.entries(incoming)){
    const previous=merged[id];
    if(!previous){merged[id]=draft;continue;}
    const newer=Date.parse(draft.updatedAt)>Date.parse(previous.updatedAt)?draft:previous;
    merged[id]={...newer,best:Math.max(previous.best,draft.best),attempts:Math.max(previous.attempts,draft.attempts)};
  }
  return merged;
}
export function makeWorksheetTransfer(storage,owner,name='Guest'){
  const book=validateWorksheetBook(loadWorksheetBook(storage,owner));
  const transfer={kind:'atollingo-worksheet-transfer',version:1,learnerName:String(name).slice(0,40),exportedAt:new Date().toISOString(),book};
  const raw=JSON.stringify(transfer,null,2);if(raw.length>TRANSFER_LIMIT)throw Error('This worksheet backup is too large.');return raw;
}
export function parseWorksheetTransfer(raw){
  if(typeof raw!=='string'||raw.length>TRANSFER_LIMIT)throw Error('Choose a worksheet backup smaller than 500 KB.');
  let transfer;try{transfer=JSON.parse(raw);}catch{throw Error('This file is not valid JSON.');}
  if(transfer?.kind!=='atollingo-worksheet-transfer'||transfer.version!==1||typeof transfer.learnerName!=='string'||transfer.learnerName.length>40||!Number.isFinite(Date.parse(transfer.exportedAt)))throw Error('Choose an Atollingo worksheet backup.');
  validateWorksheetBook(transfer.book);return transfer;
}
export function importWorksheetTransfer(storage,owner,raw){
  const incoming=parseWorksheetTransfer(raw),current=validateWorksheetBook(loadWorksheetBook(storage,owner));
  const merged=mergeWorksheetBooks(current,incoming.book);
  // Write both untouched versions before updating the selected learner's book.
  const recovery=JSON.stringify({kind:'atollingo-worksheet-transfer-recovery',version:1,owner,at:new Date().toISOString(),current,incoming:incoming.book});
  storage.setItem(`atollingo_worksheet_transfer_recovery:${owner}:${crypto.randomUUID()}`,recovery);
  storage.setItem(`${WORKSHEET_KEY}:${owner}`,JSON.stringify(merged));
  if(typeof window!=='undefined')window.dispatchEvent(new Event('atollingo-change'));
  return merged;
}
