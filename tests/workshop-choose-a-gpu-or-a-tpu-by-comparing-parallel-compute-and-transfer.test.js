import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopLearningAccelerators} from '../src/workshop-choose-a-gpu-or-a-tpu-by-comparing-parallel-compute-and-transfer.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopLearningAccelerators;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.roles.run([trials.roles.answer].flat()).plot.rows.map(r=>r[2]),["データの準備と全体の制御","並列度と、データの移動","対応する演算、形、装置への移動"]);
 assert.deepEqual(trials.time.run([trials.time.answer].flat()).plot.rows.map(r=>r[3]),["0.8 ms","0.8 ms"]);
 assert.deepEqual(trials.check.run([trials.check.answer].flat()).plot.rows.map(r=>r[2]),["１件とまとまった入力を分ける","データ型の違いで確認","どれも同じように動くとは限らない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-choose-a-gpu-or-a-tpu-by-comparing-parallel-compute-and-transfer';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-ai-machine-learning')?.available.includes(id)??false;
 assert.equal(visible(["workshop-compare-what-models-can-fit-and-what-the-learning-bound-actually-covers"]),false);
 assert.equal(visible(["workshop-compare-popularity-and-personalized-recommendations-on-later-movie-ratings"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopLearningAccelerators).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
