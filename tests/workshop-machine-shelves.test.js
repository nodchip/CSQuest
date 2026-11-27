import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopMachineShelvesTrials} from '../src/workshop-machine-shelves.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopMachineShelvesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.layout.run([1]).plot.rows.map(r=>r.slice(1)),[
  ['kind 0 ／ lights 4 ／ flags 8','12バイト','36バイト'],
  ['lights 0 ／ flags 4 ／ kind 6','8バイト','24バイト'],
 ]);
 assert.deepEqual(trials.stride.run([0]).plot.rows.map(r=>r.slice(1)),[['0','12','24'],['0','8','16']]);
 assert.deepEqual(trials.storage.run([2]).plot.rows.map(r=>r.slice(1,3)),[['1','2'],['1','1'],['5','5']]);
 assert.equal(trials.metadata.run([1]).plot.rows.length,4);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-machine-shelves';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='runtime-craft')?.available.includes(id)??false;
 assert.equal(visible(["workshop-memory-rooms"]),false);
 assert.equal(visible(["workshop-call-frames"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopMachineShelvesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
