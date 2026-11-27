import test from 'node:test';
import assert from 'node:assert/strict';
import {harborScalingTrials,scalingCase} from '../src/harbor-scaling-tides.js';
import {checkNewEntrance,newEntrances} from '../src/new-entrances.js';
import {harborQuestGroups} from '../src/harbor-quest-groups.js';

const id='harbor-scaling-tides';

test('仕事量を固定する場合と一人あたりを固定する場合の時間と効率',()=>{
 assert.deepEqual([1,2,3,6,7].map(people=>scalingCase(6,people).elapsed),[8,5,4,3,3]);
 assert.equal(scalingCase(6,2).speedup,1.6);
 assert.equal(scalingCase(6,2).efficiency,0.8);
 assert.deepEqual([1,2,3,6].map(people=>scalingCase(6*people,people).elapsed),[8,8,8,8]);
 assert.equal(scalingCase(12,2).serial,14);
 assert.equal(scalingCase(12,2).speedup,1.75);
 assert.equal(scalingCase(12,2).efficiency,0.875);
});

test('分担できる準備と時間の概算を、従来の計画と比較する',()=>{
 assert.deepEqual([1,2,3,6].map(people=>scalingCase(6,people,true).preparation),[2,1,1,1]);
 assert.deepEqual([1,2,3,6].map(people=>scalingCase(6,people,true).elapsed),[8,4,3,2]);
 assert.deepEqual([6,600].map(people=>scalingCase(60000,people).elapsed),[10002,102]);
 assert.match(harborScalingTrials.limit.run([1]).lines.join(' '),/４倍.*３刻/);
 assert.match(harborScalingTrials.estimate.run([2]).lines.join(' '),/10002 刻.*102 刻/);
});

test('六つの判断と進行が一致し、灯台を直した後に開く',()=>{
 const quest=newEntrances[id],trials=Object.values(harborScalingTrials);
 assert.equal(quest.scenarios.length,trials.length);
 for(const [index,trial] of trials.entries()){
  assert.match(quest.scenarios[index].operationTrial,/^pdc-tides-/);
  for(const choices of [[],[0],[1],[2],[3],[0,1],[2,2]]){
   assert.equal(trial.run(choices).ok,checkNewEntrance(id,index,choices));
  }
 }
 const available=completed=>harborQuestGroups(completed,false).find(group=>group.id==='local').available.includes(id);
 assert.equal(available(['harbor-dependencies']),false);
 assert.equal(available(['harbor-work-span']),true);
});
