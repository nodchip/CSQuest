import test from 'node:test';
import assert from 'node:assert/strict';
import {finiteFerryMdpCases} from '../src/workshop-plan-for-two-ferry-days-with-action-dependent-chances.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=finiteFerryMdpCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.states.run([trials.states.answer].flat()).plot.rows.map(r=>r[3]),["1/4","3/4","1/4","3/4"]);
 assert.deepEqual(trials.lastDay.run([trials.lastDay.answer].flat()).plot.rows.map(r=>r[3]),["運んで6点","整備して1点"]);
 assert.deepEqual(trials.twoDays.run([trials.twoDays.answer].flat()).plot.rows.map(r=>r[3]),["8.25","8.75"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-plan-for-two-ferry-days-with-action-dependent-chances';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='make-a-plan-and-adjust-it-in-use')?.available.includes(id)??false;
 assert.equal(visible(["workshop-turn-a-delivery-job-into-smaller-conditional-tasks"]),false);
 assert.equal(visible(["workshop-let-one-cart-wait-off-the-bridge-while-the-other-crosses"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(finiteFerryMdpCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
