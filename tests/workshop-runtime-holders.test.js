import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopRuntimeHoldersTrials} from '../src/workshop-runtime-holders.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopRuntimeHoldersTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.dispatch.run([1]).plot.rows.map(r=>r.slice(1)),[['基本の表','Lamp.amount','2'],['明るい灯りの表','Bright.amount','5']]);
 assert.deepEqual(trials.closures.run([0]).plot.rows.map(r=>r[3]),['13','12','13']);
 assert.deepEqual(trials.capture.run([2]).plot.rows.map(r=>r[2]),['14','14','13']);
 assert.equal(trials.compare.run([1]).plot.rows.length,2);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-runtime-holders';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='machine-workshop')?.available.includes(id)??false;
 assert.equal(visible(["workshop-machine-runes","workshop-execution-plans"]),false);
 assert.equal(visible(["workshop-cross-targets"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopRuntimeHoldersTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
