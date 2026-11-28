import test from 'node:test';
import assert from 'node:assert/strict';
import {atomicFerrySeat} from '../src/workshop-confirm-the-last-ferry-seat-with-one-atomic-decision.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=atomicFerrySeat;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["残席表示は直前の写し","現在の残席が正の場合だけ、残席を一つ減らすのを一操作にする","実際に更新された件数が１なら確定、０なら満席"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["ともに１席","更新した行は１件、次は０件","残り０席"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-confirm-the-last-ferry-seat-with-one-atomic-decision';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-sec-coding')?.available.includes(id)??false;
 assert.equal(visible(["workshop-preserve-a-shelf-check-while-choosing-safe-rust-operations"]),false);
 assert.equal(visible(["workshop-check-the-size-of-a-bounded-receipt-before-reserving-space"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(atomicFerrySeat).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
