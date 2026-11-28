import test from 'node:test';
import assert from 'node:assert/strict';
import {robotSafetyAndInteraction} from '../src/workshop-make-a-model-cart-stop-and-communicate-its-state-when-people-share-the-path.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=robotSafetyAndInteraction;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["車は安全な条件で止まるように設計","人がいないとは考えず、確認が取れるまで止まる","係が模型を別の方法で止められるようにする"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["何を待っているかを文字や分かる表示で伝える","減った危険を確認し、決められた再開の判断を行う","形、文字、音を必要に応じて組み合わせる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-make-a-model-cart-stop-and-communicate-its-state-when-people-share-the-path';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-robot')?.available.includes(id)??false;
 assert.equal(visible(["workshop-plan-a-route-for-a-model-arduino-cart-and-stop-when-the-way-is-blocked"]),false);
 assert.equal(visible(["workshop-pick-up-a-light-model-block-and-respond-to-slip-without-squeezing-harder"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(robotSafetyAndInteraction).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
