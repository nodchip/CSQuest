import assert from 'node:assert/strict';
import test from 'node:test';
import {newEntrances} from '../src/new-entrances.js';
import {
 denormalizationCosts,runCopyingChoice,runCopyingUpdate,runCoveringDesign,
 runCoveringVisibility,runIndexWorkload,tuningCosts,
} from '../src/valley-index-tuning.js';

test('the returned column belongs in the index and an unchecked heap page must still be visited',()=>{
 assert.match(runCoveringDesign([0]).lines.join('\n'),/月草・星草・風草.*2 頁.*0 頁/);
 assert.match(runCoveringDesign([2]).lines[0],/品名の索引だけでは/);
 assert.match(runCoveringVisibility([1]).lines.join('\n'),/P2.*1 頁/);
 assert.equal(runCoveringVisibility([0]).ok,false);
});

test('different workloads make all three sets of indexes optimal once maintenance is counted',()=>{
 assert.deepEqual(tuningCosts('reads').map(cost=>cost.total),[50,34,18]);
 assert.deepEqual(tuningCosts('mixed').map(cost=>cost.total),[32,18,19]);
 assert.deepEqual(tuningCosts('writes').map(cost=>cost.total),[16,21,26]);
 assert.deepEqual(tuningCosts('mixed')[1],{reads:10,writes:8,total:18});
});

test('copying names trades 12 reads for four extra writes and all copies must agree',()=>{
 assert.deepEqual(denormalizationCosts(),[{reads:36,writes:2,total:38},{reads:24,writes:6,total:30}]);
 assert.match(runCopyingChoice([2]).lines.at(-1),/古い名前/);
 assert.match(runCopyingUpdate([0]).lines[0],/新森。注文１　森。注文２　森/);
 assert.match(runCopyingUpdate([1]).lines[0],/新森。注文１　新森。注文２　森/);
 assert.match(runCopyingUpdate([2]).lines[0],/新森。注文１　新森。注文２　新森/);
});

test('all seven stages require choosing one correct approach',()=>{
 const stages=newEntrances['valley-index-tuning'].scenarios;
 const trials=[runCoveringDesign,runCoveringVisibility,choice=>runIndexWorkload(choice,'reads'),
  choice=>runIndexWorkload(choice,'mixed'),choice=>runIndexWorkload(choice,'writes'),runCopyingChoice,runCopyingUpdate];
 assert.equal(stages.length,trials.length);
 for(const [index,trial] of trials.entries()){
  assert.equal(trial([]).ok,false);
  assert.equal(trial([0,1]).ok,false);
  for(const candidate of [0,1,2]){
   const result=trial([candidate]);
   assert.equal(result.ok,candidate===[0,1,2,1,0,1,2][index],stages[index].operationTrial);
   assert.ok(result.lines.every(line=>typeof line==='string' && line.length>0));
  }
 }
});
