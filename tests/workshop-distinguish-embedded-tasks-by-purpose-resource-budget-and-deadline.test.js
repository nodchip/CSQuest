import test from 'node:test';
import assert from 'node:assert/strict';
import {embeddedSystemTimeClasses} from '../src/workshop-distinguish-embedded-tasks-by-purpose-resource-budget-and-deadline.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=embeddedSystemTimeClasses;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["過ぎれば作業の要求を満たさない","時折の遅れで役立ち方が下がる","いつまでに結果を出すという厳しい時間の約束はない"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["機器の時刻、読み取る部品、指示の出力を確かめる","限られたメモリ、電池、処理時間","機器が離れた場所にある場合も動作を保てるか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-distinguish-embedded-tasks-by-purpose-resource-budget-and-deadline';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-embedded')?.available.includes(id)??false;
 assert.equal(visible(["workshop-pick-up-a-light-model-block-and-respond-to-slip-without-squeezing-harder"]),false);
 assert.equal(visible(["workshop-make-a-model-cart-stop-and-communicate-its-state-when-people-share-the-path"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(embeddedSystemTimeClasses).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
