import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopDesignTheSharedDepotTrials} from '../src/workshop-design-the-shared-depot.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopDesignTheSharedDepotTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,[1,0,2],2,0]);
 assert.deepEqual(trials.quality.run([trials.quality.answer].flat()).plot.rows.map(r=>r[0]),["安全性","活性","堅牢性","スケーラビリティ","セキュリティ"]);
 assert.deepEqual(trials.design.run([trials.design.answer].flat()).plot.rows.map(r=>r[1]),["受付","在庫を扱う記録庫","返事の担当"]);
 assert.deepEqual(trials.tests.run([trials.tests.answer].flat()).plot.rows.map(r=>r[1]),["合う","違う","違う","違う","違う"]);
 assert.deepEqual(trials.tests.run([trials.tests.answer].flat()).plot.rows.map(r=>r[2]),["合う","合う","合う","合う","合う"]);
 assert.deepEqual(trials.capacity.run([trials.capacity.answer].flat()).plot.rows.map(r=>r[3]),["3","6","7"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-design-the-shared-depot';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='plan-and-share-the-workshop')?.available.includes(id)??false;
 assert.equal(visible(["workshop-different-locks-for-different-doors"]),false);
 assert.equal(visible(["workshop-which-guard-notices-what"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopDesignTheSharedDepotTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
