import test from 'node:test';
import assert from 'node:assert/strict';
import {defensivePickupInputValidation} from '../src/workshop-validate-a-pickup-count-before-making-a-persistent-change.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=defensivePickupInputValidation;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["受け付けて残り2","受付を作らず残り4","受付を作らず残り4"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["どんな数が必要で、何を変えられるか","拒否では元の状態を保つ","通常、ちょうど、少な過ぎる、多過ぎる条件"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-validate-a-pickup-count-before-making-a-persistent-change';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-construction')?.available.includes(id)??false;
 assert.equal(visible(["workshop-restore-service-with-least-access-and-a-recovery-flow-people-can-use"]),false);
 assert.equal(visible(["workshop-add-a-failing-empty-manifest-test-before-fixing-a-total"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(defensivePickupInputValidation).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
