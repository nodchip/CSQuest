import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopFunctionsWithFreeNamesTrials} from '../src/workshop-functions-with-free-names.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopFunctionsWithFreeNamesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.bindings.run([trials.bindings.answer].flat()).plot.rows.map(r=>r[1]),["(λx.λy.x) y","(λx.λz.x) y","λz.y"]);
 assert.deepEqual(trials.evaluation.run([trials.evaluation.answer].flat()).plot.rows.map(r=>r[0]),["0","1","2","3","4"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-functions-with-free-names';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='formal-rules')?.available.includes(id)??false;
 assert.equal(visible(["workshop-preserved-receipts"]),false);
 assert.equal(visible(["workshop-possible-path-conditions"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(workshopFunctionsWithFreeNamesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
