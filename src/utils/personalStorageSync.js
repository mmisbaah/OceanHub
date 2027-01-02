import {WORKSHEET_KEY,loadWorksheetBook} from './worksheetProgress.js';
import {validateWorksheetBook,mergeWorksheetBooks} from './worksheetTransfer.js';
export const storageOwner=account=>`storage:${account.provider}:${account.id}`;
const pendingKey=owner=>`atollingo_storage_imports_v1:${owner}`;
export function createProgressSync({storage,account,provider,onStatus=()=>{},onChange=()=>{}}){
  const owner=storageOwner(account);let running=null,again=false,stopped=false;
  const read=()=>validateWorksheetBook(loadWorksheetBook(storage,owner));
  const write=book=>storage.setItem(`${WORKSHEET_KEY}:${owner}`,JSON.stringify(book));
  function pending(){const values=JSON.parse(storage.getItem(pendingKey(owner))||'[]');if(!Array.isArray(values)||values.length>20)throw Error('Saved imports could not be read. Download a device backup before continuing.');for(const item of values)validateWorksheetBook(item.book);return values;}
  async function sync(){
    if(stopped)return;if(running){again=true;return running;}
    running=(async()=>{
      do{
        again=false;onStatus('Syncing to your storage…','');
        try{
          const remote=await provider.readAll();if(stopped)return;
          const local=read(),merged=mergeWorksheetBooks(remote,local),imports=pending();
          const changedDraft=Object.keys(local).some(id=>merged[id]&&JSON.stringify(local[id].answers)!==JSON.stringify(merged[id].answers));
          if(changedDraft)await provider.archive(local);
          for(const item of imports)await provider.archive(item.book);
          if(stopped)return;
          // A different device only updates its own session file. This session
          // never overwrites or deletes another device's saved snapshot.
          if(JSON.stringify(merged)!==JSON.stringify(remote))await provider.write(merged);
          if(stopped)return;
          const newest=read(),next=mergeWorksheetBooks(merged,newest);
          const latestWouldBeReplaced=Object.keys(newest).some(id=>next[id]&&JSON.stringify(newest[id].answers)!==JSON.stringify(next[id].answers));
          if(latestWouldBeReplaced){
            await provider.archive(newest);
            if(JSON.stringify(read())!==JSON.stringify(newest)){again=true;continue;}
          }
          if(JSON.stringify(next)!==JSON.stringify(merged))again=true;
          write(next);
          const importedIds=new Set(imports.map(item=>item.id));storage.setItem(pendingKey(owner),JSON.stringify(pending().filter(item=>!importedIds.has(item.id))));
          onChange();onStatus(again?'Saved on this device. Finishing sync…':'Saved to your storage. Ready on your other devices.','');
        }catch(error){onStatus('Saved on this device. Storage sync needs a retry.',error.message);throw error;}
      }while(again&&!stopped);
    })();
    try{await running;}finally{running=null;}
  }
  async function copyFrom(sourceOwner){
    if(stopped)throw Error('Reconnect your storage account first.');
    if(!sourceOwner||sourceOwner.startsWith('storage:'))throw Error('Choose an existing browser learner.');
    const source=validateWorksheetBook(loadWorksheetBook(storage,sourceOwner));if(!Object.keys(source).length)throw Error('That learner has no saved worksheets.');
    const imports=pending();if(imports.length>=20)throw Error('Sync your pending copies before importing more work.');
    const item={id:crypto.randomUUID(),book:source};
    storage.setItem(`atollingo_storage_import_backup:${owner}:${item.id}`,JSON.stringify(source));
    storage.setItem(pendingKey(owner),JSON.stringify([...imports,item]));
    write(mergeWorksheetBooks(read(),source));onChange();await sync();
  }
  return {owner,sync,copyFrom,stop(){stopped=true;},book:read};
}
