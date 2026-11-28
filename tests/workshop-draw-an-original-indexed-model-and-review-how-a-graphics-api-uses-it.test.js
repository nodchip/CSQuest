import test from 'node:test';
import assert from 'node:assert/strict';
import {gameGraphicsApisAndModel} from '../src/workshop-draw-an-original-indexed-model-and-review-how-a-graphics-api-uses-it.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=gameGraphicsApisAndModel;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["立体の形と、必要なら色などの値","どの頂点をつなぐかを指定","見る向き、色を計算する処理、重なりの深さの条件"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["描画のAPI。使える機器やデータ、準備する状態や仕組みが違う","入力や窓など、描画の外の働きも扱う選択がある","描画の機能と、素材、入力、表示できない場合も確かめる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-draw-an-original-indexed-model-and-review-how-a-graphics-api-uses-it';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-spd-game')?.available.includes(id)??false;
 assert.equal(visible(["workshop-inspect-a-game-loop-with-a-cpu-sampling-profiler-and-distinct-memory-measures"]),false);
 assert.equal(visible(["workshop-replace-a-smooth-game-fragment-shader-with-a-two-band-shader"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(gameGraphicsApisAndModel).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
