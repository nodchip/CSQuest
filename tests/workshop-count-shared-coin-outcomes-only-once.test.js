import test from 'node:test';
import assert from 'node:assert/strict';
import {probabilityCoinsAndIndependenceCases} from '../src/workshop-count-shared-coin-outcomes-only-once.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=probabilityCoinsAndIndependenceCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.outcomeSpace.run([trials.outcomeSpace.answer].flat()).plot.rows.map(r=>r[2]),[2,1,1,0]);
 assert.deepEqual(trials.union.run([trials.union.answer].flat()).plot.rows.map(r=>r[2]),["1/2","1/2","1/4",0]);
 assert.deepEqual(trials.independence.run([trials.independence.answer].flat()).plot.rows.map(r=>r[2]),["1/4","0"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-count-shared-coin-outcomes-only-once';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='choose-how-to-represent-and-update-knowledge')?.available.includes(id)??false;
 assert.equal(visible(["workshop-keep-symbolic-seals-and-learned-numbers-for-different-jobs"]),false);
 assert.equal(visible(["workshop-update-the-iris-estimate-after-measuring-a-petal"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(probabilityCoinsAndIndependenceCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
