import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopSpiritsAndPropertiesTrials} from '../src/workshop-spirits-and-properties.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopSpiritsAndPropertiesTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.individual.run([1]).plot.rows.map(r=>r.slice(1)),[['アオ','真'],['アオ','偽'],['アオ、ビオ','真']]);
 assert.deepEqual(trials.higher.run([0]).plot.rows,[['偽','偽','偽'],['真','偽','真'],['偽','真','偽'],['真','真','偽']]);
 assert.deepEqual(trials.connect.run([2]).plot.rows.map(r=>r.slice(3)),[['真','真','偽'],['偽','真','真']]);
 assert.deepEqual(trials.scope.run([1]).plot.rows.map(r=>r[2]),['真','偽']);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-spirits-and-properties';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='logic-rules')?.available.includes(id)??false;
 assert.equal(visible(["workshop-three-styles"]),false);
 assert.equal(visible(["workshop-three-styles","workshop-waiting-equations"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopSpiritsAndPropertiesTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
