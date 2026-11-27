import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopInterveningCallsTrials} from '../src/workshop-intervening-calls.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopInterveningCallsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.changed.run([1]).plot.rows.map(r=>r.slice(1)),[['3','3','0','0'],['3','9','6','0']]);
 assert.deepEqual(trials.ir.run([2]).plot.rows.map(r=>r.slice(2)),[['残す','二つの読みの差'],['残す','0']]);
 assert.deepEqual(trials.knowledge.run([0]).plot.rows.map(r=>r[1]),['保留','可能','可能']);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-intervening-calls';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='analysis-tools')?.available.includes(id)??false;
 assert.equal(visible(["workshop-possible-branches"]),false);
 assert.equal(visible(["workshop-two-inspections"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopInterveningCallsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
