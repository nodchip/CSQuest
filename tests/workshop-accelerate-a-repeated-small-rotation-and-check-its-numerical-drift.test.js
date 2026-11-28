import test from 'node:test';
import assert from 'node:assert/strict';
import {gameRotationRecurrence} from '../src/workshop-accelerate-a-repeated-small-rotation-and-check-its-numerical-drift.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=gameRotationRecurrence;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["その回の角度を使ってcosとsinを計算","一定の角度のcos・sinを用意し、前の座標に回転を掛ける","256回ごとに長さを１へ戻し、位置の違いを調べる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["時間の中央値1.433ms","中央値0.194ms。成分の最大差は約3.6×10⁻¹⁴","同じ刻み・入力・実行環境で比較。機器や角度が違う場合は別に確認"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-accelerate-a-repeated-small-rotation-and-check-its-numerical-drift';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-game')?.available.includes(id)??false;
 assert.equal(visible(["workshop-order-physics-update-vertex-processing-rasterization-and-fragment-shading"]),false);
 assert.equal(visible(["workshop-keep-game-simulation-consistent-and-reduce-collision-candidates-with-a-grid"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(gameRotationRecurrence).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
