import test from 'node:test';
import assert from 'node:assert/strict';
import {softModelGraspAndManipulation} from '../src/workshop-pick-up-a-light-model-block-and-respond-to-slip-without-squeezing-harder.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=softModelGraspAndManipulation;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["両方の面が届く。重心の近くを選びやすい","偏った位置にあり、持ち上げると傾きやすい","つかむ強さの上限があり、形が変わらないようにする"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["決めた高さと範囲だけ動かす","安全な台へ戻して位置や面を確かめる","模型の作業を止めて確認する"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-pick-up-a-light-model-block-and-respond-to-slip-without-squeezing-harder';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-robot')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-how-the-same-force-accelerates-two-different-model-cart-loads"]),false);
 assert.equal(visible(["workshop-plan-a-route-for-a-model-arduino-cart-and-stop-when-the-way-is-blocked"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(softModelGraspAndManipulation).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
