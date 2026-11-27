import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopRestartedRoutesTrials} from '../src/workshop-restarted-routes.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopRestartedRoutesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.continuation.run([trials.continuation.answer].flat()).plot.rows.map(r=>r[2]),["11","11、14","11、14、17"]);
 assert.deepEqual(trials.option.run([trials.option.answer].flat()).plot.rows.map(r=>r[3]),["1","0","1"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-restarted-routes';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='advanced-constructs')?.available.includes(id)??false;
 assert.equal(visible(["workshop-reviewed-suggestions"]),false);
 assert.equal(visible(["workshop-three-rule-actions"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopRestartedRoutesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
