import test from 'node:test';
import assert from 'node:assert/strict';
import {lockFreeProgressAndDataRaceDistinction} from '../src/workshop-reason-about-shared-state-and-progress-in-a-lock-free-design.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=lockFreeProgressAndDataRaceDistinction;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["同じ共有状態へ、順を決めずに書き込む処理を避ける","期待した状態の時だけ、新しい値へまとめて変える","誰かが進むことと、一人ずつ何回以内に終わるかは異なる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["どの値を一つの更新として扱うか","条件に合わない時に、状態を読み直して続けるか","許す順序、何が変わらないか、どう進んだか"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-reason-about-shared-state-and-progress-in-a-lock-free-design';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-formal')?.available.includes(id)??false;
 assert.equal(visible(["workshop-check-preconditions-and-postconditions-for-booking-and-cancellation"]),false);
 assert.equal(visible(["workshop-compare-natural-language-with-a-precise-reservation-model"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(lockFreeProgressAndDataRaceDistinction).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
