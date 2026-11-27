import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopAgreedCallSlotsTrials} from '../src/workshop-agreed-call-slots.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopAgreedCallSlotsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.agreement.run([0]).plot.rows.map(r=>r[3]),['47','74']);
 assert.deepEqual(trials.dispatch.run([2]).plot.rows.map(r=>r[2]),['15','25']);
 assert.match(trials.memory.run([1]).plot.rows[2][1],/malloc と free/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-agreed-call-slots';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='machine-code')?.available.includes(id)??false;
 assert.equal(visible(["workshop-travelling-code"]),false);
 assert.equal(visible(["workshop-two-machine-codes"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopAgreedCallSlotsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
