import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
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
 assert.match(runCopyingUpdate([0]).lines[0],/新森。注文1　森。注文2　森/);
 assert.match(runCopyingUpdate([1]).lines[0],/新森。注文1　新森。注文2　森/);
 assert.match(runCopyingUpdate([2]).lines[0],/新森。注文1　新森。注文2　新森/);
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

test('trial results determine advancement',()=>{
 const id="valley-index-tuning";
 const trials=[[[["run"],"元の帳面を開く頁数 2"],[["pages:named","run"],"元の帳面を開く頁数 0"],[["pages:namesOnly","run"],"名前からしか引けない"]],[[["run"],"開く頁数 0"],[["seal:part","run"],"開く頁数 1"],[["seal:none","run"],"開く頁数 2"]],[[["run"],"合計で触れた頁 50"],[["books:one","run"],"合計で触れた頁 34"],[["books:both","run"],"合計で触れた頁 18"]],[[["run"],"合計で触れた頁 32"],[["books:one","run"],"合計で触れた頁 18"],[["books:both","run"],"合計で触れた頁 19"]],[[["run"],"合計で触れた頁 16"],[["books:one","run"],"合計で触れた頁 21"],[["books:both","run"],"合計で触れた頁 26"]],[[["run"],"合計で触れた行 38"],[["mode:copied","run"],"合計で触れた行 30"],[["rate:often","run"],"合計で触れた行 48"],[["mode:separate","run"],"合計で触れた行 44"]],[[["run"],"前の名前が注文に残った"],[["write:one","run"],"次の注文の村名 森"],[["write:all","run"],"三か所の名前がそろった"]]];
 for(const [stage,comparisons] of trials.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
  for(const [i,[trial,expected]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment(id,stage,actions);
   assert.ok(view.observations.at(-1).includes(expected),view.observations.at(-1));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});
