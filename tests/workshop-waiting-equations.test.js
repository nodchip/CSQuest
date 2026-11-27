import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopWaitingEquationsTrials} from '../src/workshop-waiting-equations.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopWaitingEquationsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,2,0,1]);
 assert.deepEqual(trials.narrowed.run([1]).plot.rows,[['Dry','0','条件不成立'],['Wet','2','条件成立']]);
 assert.deepEqual(trials.wait.run([2]).plot.rows.map(r=>r[2]),['待つ','条件成立','条件不成立']);
 assert.deepEqual(trials.unification.run([0]).plot.rows.map(r=>r.slice(1)),[['異なる形','2 と 2','一致'],['異なる形','0 と 2','不一致']]);
 assert.deepEqual(trials.solutions.run([1]).plot.rows.map(r=>r[2]),['Dry','なし','Wet']);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-waiting-equations';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='functional-machines')?.available.includes(id)??false;
 assert.equal(visible(["workshop-shared-mailbox"]),false);
 assert.equal(visible(["workshop-mold-and-mirror"]),true);
 assert.equal(newEntrances[id].scenarios.length,5);
 Object.values(workshopWaitingEquationsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
