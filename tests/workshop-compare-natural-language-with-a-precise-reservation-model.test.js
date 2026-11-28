import test from 'node:test';
import assert from 'node:assert/strict';
import {compareFormalSpecificationLanguageTradeoffs} from '../src/workshop-compare-natural-language-with-a-precise-reservation-model.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=compareFormalSpecificationLanguageTradeoffs;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[2]),["利用する目的や意図を話し合える","どんな状態変化があり得るかを曖昧にせず表す","一定の容量で状態を探索する"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["条件を確認でき、実行可能な状態や反例を調べられる","表す範囲の選択、学ぶ時間、状態数が増えること","保存や通信は省いた。別の試験も必要"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-compare-natural-language-with-a-precise-reservation-model';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-formal')?.available.includes(id)??false;
 assert.equal(visible(["workshop-monitor-failure-windows-and-alert-only-when-the-sample-and-duration-match"]),false);
 assert.equal(visible(["workshop-check-preconditions-and-postconditions-for-booking-and-cancellation"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(compareFormalSpecificationLanguageTradeoffs).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
