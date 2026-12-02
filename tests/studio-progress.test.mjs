import test from 'node:test';
import assert from 'node:assert/strict';
import {saveProfile,getProgress,recordStudioCompletion,switchProfile} from '../src/utils/unifiedProgressTracker.js';
const storage=new Map();globalThis.localStorage={getItem:key=>storage.get(key)||null,setItem:(key,value)=>storage.set(key,value)};
test('discovery rewards deduplicate, upgrade and remain scoped to the active learner',()=>{
 const a=saveProfile({displayName:'Learner A',grade:2,difficulty:'Easy',avatarId:'avatar-01'});
 recordStudioCompletion('plant',1,2,a.studentId);assert.equal(getProgress().stars,2);
 recordStudioCompletion('plant',1,2,a.studentId);assert.equal(getProgress().stars,2);
 recordStudioCompletion('plant',2,2,a.studentId);assert.equal(getProgress().stars,3);
 assert.equal(getProgress().activities.length,1);assert.equal(getProgress().badges.length,1);
 const b=saveProfile({displayName:'Learner B',grade:3,difficulty:'Medium',avatarId:'avatar-18'});
 assert.throws(()=>recordStudioCompletion('plant',2,2,a.studentId),/Reconnect/);
 assert.equal(getProgress(b.studentId).stars,0);
 assert.throws(()=>recordStudioCompletion('plant',3,2,b.studentId),/Invalid/);
 assert.throws(()=>recordStudioCompletion('robot',1,99,b.studentId),/Invalid/);
 switchProfile(a.studentId);assert.equal(getProgress().stars,3);
});
